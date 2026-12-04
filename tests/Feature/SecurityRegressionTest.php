<?php

use App\Models\Article;
use App\Models\Subscriber;
use App\Models\User;
use App\Support\ArticlePresenter;
use Database\Seeders\CategoriesSeeder;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

test('password reset has a uniform response and limits repeated requests', function () {
    Notification::fake();
    $user = User::factory()->create();
    $url = route('password.email');

    $known = $this->postJson($url, ['email' => $user->email])->assertOk();
    $this->postJson($url, ['email' => 'unknown@example.test'])->assertOk()->assertExactJson($known->json());
    Notification::assertSentToTimes($user, ResetPassword::class, 1);

    for ($attempt = 0; $attempt < 3; $attempt++) {
        $this->postJson($url, ['email' => 'unknown@example.test'])->assertOk();
    }

    $this->postJson($url, ['email' => 'unknown@example.test'])->assertStatus(429);
});

test('contact requests are bounded and repeated requests are throttled', function () {
    $this->postJson('/ar/contact', ['message' => str_repeat('a', 20000)])
        ->assertUnprocessable()->assertJsonValidationErrors('message');

    for ($attempt = 0; $attempt < 4; $attempt++) {
        $this->postJson('/ar/contact', [])->assertUnprocessable();
    }

    $this->postJson('/ar/contact', [])->assertStatus(429);
});

test('subscriber search sends quoted input as a bound value', function () {
    $admin = superAdmin();
    Subscriber::factory()->create(['email' => 'reader@example.test']);
    $search = "O'Reilly";
    $matchingQueries = [];

    DB::listen(function (QueryExecuted $event) use (&$matchingQueries, $search): void {
        if (in_array("%{$search}%", $event->bindings, true)) {
            $matchingQueries[] = $event->sql;
        }
    });

    $this->actingAs($admin)->get('/admin/subscribers?'.http_build_query(['search' => $search]))->assertOk();

    expect($matchingQueries)->not->toBeEmpty();
    foreach ($matchingQueries as $sql) {
        expect($sql)->toContain('?')->not->toContain($search);
    }
    expect(Subscriber::count())->toBe(1);
});

test('newsletter confirmation requires a valid signature and an explicit submission', function () {
    $this->post('/fr/newsletter', ['email' => 'reader@example.test'])->assertSessionHasNoErrors();
    $subscriber = Subscriber::sole();
    $email = Mail::getSymfonyTransport()->messages()->sole()->getOriginalMessage();
    expect($email->getTo()[0]->getAddress())->toBe($subscriber->email);
    $url = trim(Str::after($email->getTextBody(), "\n\n"));

    $this->post($url.'&extra=1')->assertForbidden();
    $this->get($url)->assertOk();
    expect($subscriber->fresh()->confirmed_at)->toBeNull();

    $this->post($url)->assertRedirect('/fr');
    expect($subscriber->fresh()->confirmed_at)->not->toBeNull();
});

test('article uploads are private until publication and access ends on soft deletion', function () {
    Storage::fake('article-media');
    $this->seed(CategoriesSeeder::class);
    $editor = publicationAdmin();
    $this->actingAs($editor)->post('/admin/sections/news/articles', [
        'ar' => ['title' => 'Private attachment'],
        'status' => 'draft',
        'image' => UploadedFile::fake()->image('preview.png', 500, 500),
    ])->assertSessionHasNoErrors();

    $article = Article::sole();
    $media = $article->getFirstMedia('image');
    $url = ArticlePresenter::mediaUrl($media, 'thumb');
    expect($media->disk)->toBe('article-media');
    $this->get($url)->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');
    auth()->logout();

    $this->get($url)->assertNotFound();
    $article->update(['status' => 'published', 'published_at' => now()->addDay()]);
    $this->get($url)->assertNotFound();
    $article->update(['published_at' => now()->subMinute()]);
    $this->get($url)->assertOk();
    $article->delete();
    $this->get($url)->assertNotFound();
});

test('article creation and update require separate permission to submit published status', function () {
    $this->seed(CategoriesSeeder::class);
    $editor = publicationAdmin();
    $editor->roles()->sole()->revokePermissionTo('articles.publish');
    $editor->unsetRelation('roles');

    $url = '/admin/sections/news/articles';
    $draft = ['ar' => ['title' => 'Editorial draft'], 'status' => 'draft'];
    $published = [...$draft, 'status' => 'published'];

    $this->actingAs($editor)->post($url, $published)->assertForbidden();
    $this->post($url, $draft)->assertSessionHasNoErrors();
    $this->put($url.'/'.Article::sole()->id, $published)->assertForbidden();
});
