<?php

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\Category;
use App\Models\User;
use Database\Seeders\CategoriesSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Storage::fake('article-media');
    $this->seed(CategoriesSeeder::class);
    $this->news = Category::where('key', 'news')->firstOrFail();
});

/** A tiny but real PDF (the media library checks the actual file content). */
function fakePdf(string $name): UploadedFile
{
    return UploadedFile::fake()->createWithContent($name, '%PDF-1.4
1 0 obj<<>>endobj
trailer<<>>
%%EOF
');
}

function validPost(array $overrides = []): array
{
    return array_replace_recursive([
        'ar' => ['title' => 'مؤتمر وطني للشغيلة', 'subtitle' => 'عنوان فرعي', 'body' => "فقرة أولى\nفقرة ثانية"],
        'fr' => ['title' => '', 'subtitle' => '', 'body' => ''],
        'video_url' => '',
        'status' => 'published',
    ], $overrides);
}

test('the 12 sections are seeded, structures does not take posts', function () {
    expect(Category::count())->toBe(12)
        ->and(Category::where('key', 'structures')->value('accepts_posts'))->toBeFalse()
        ->and(Category::where('key', 'social-dialogue')->first()->translate('ar')->slug)->toBe('حوار-اجتماعي');
});

test('publication admin sees the section list and create form', function () {
    $this->actingAs(publicationAdmin());

    $this->get('/admin/sections/news/articles')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/sections/index')
            ->where('section.key', 'news')
            ->where('section.name_ar', 'أخبار'));

    $this->get('/admin/sections/news/articles/create')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/sections/form')
            ->where('article', null));
});

test('a post can be created with title, subtitle, image, document, video and text', function () {
    $user = publicationAdmin();

    $this->actingAs($user)
        ->post('/admin/sections/news/articles', validPost([
            'fr' => ['title' => 'Congrès national', 'subtitle' => 'Sous-titre', 'body' => 'Texte'],
            'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            'image' => UploadedFile::fake()->image('photo.jpg', 1200, 800),
            'document' => fakePdf('بلاغ.pdf'),
        ]))
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/sections/news/articles');

    $article = Article::with('translations', 'media')->sole();

    expect($article->category_id)->toBe($this->news->id)
        ->and($article->author_id)->toBe($user->id)
        ->and($article->status)->toBe(ContentStatus::Published)
        ->and($article->published_at)->not->toBeNull()
        ->and($article->translate('ar')->title)->toBe('مؤتمر وطني للشغيلة')
        ->and($article->translate('ar')->slug)->toBe('مؤتمر-وطني-للشغيلة')
        ->and($article->translate('fr')->slug)->toBe('congres-national')
        ->and($article->videoEmbedUrl())->toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
        ->and($article->getFirstMedia('image'))->not->toBeNull()
        ->and($article->getFirstMedia('document'))->not->toBeNull();

    // WebP thumbnail generated and stored file names are randomized.
    $image = $article->getFirstMedia('image');
    expect($image->hasGeneratedConversion('thumb'))->toBeTrue()
        ->and($image->file_name)->not->toBe('photo.jpg');
    Storage::disk('article-media')->assertExists($image->getPathRelativeToRoot('thumb'));
});

test('french is optional and arabic title is required', function () {
    $this->actingAs(publicationAdmin());

    $this->post('/admin/sections/news/articles', validPost(['ar' => ['title' => '']]))
        ->assertSessionHasErrors('ar.title');

    $this->post('/admin/sections/news/articles', validPost(['fr' => ['body' => 'Texte sans titre']]))
        ->assertSessionHasErrors('fr.title');

    $this->post('/admin/sections/news/articles', validPost())
        ->assertSessionHasNoErrors();

    expect(Article::sole()->hasTranslation('fr'))->toBeFalse();
});

test('uploads and video links are validated', function () {
    $this->actingAs(publicationAdmin());

    $this->post('/admin/sections/news/articles', validPost([
        'image' => UploadedFile::fake()->create('virus.php', 10, 'application/x-php'),
        'document' => UploadedFile::fake()->create('script.exe', 10, 'application/octet-stream'),
        'video_url' => 'https://evil.example.com/video',
    ]))->assertSessionHasErrors(['image', 'document', 'video_url']);

    expect(Article::count())->toBe(0);
});

test('html is stripped from the text fields', function () {
    $this->actingAs(publicationAdmin());

    $this->post('/admin/sections/news/articles', validPost([
        'ar' => ['title' => '<script>alert(1)</script>عنوان', 'body' => '<img src=x onerror=alert(1)>نص'],
    ]))->assertSessionHasNoErrors();

    $translation = Article::sole()->translate('ar');
    expect($translation->title)->toBe('alert(1)عنوان')
        ->and($translation->body)->toBe('نص');
});

test('a post can be edited, its files replaced or removed', function () {
    $this->actingAs(publicationAdmin());
    $this->post('/admin/sections/news/articles', validPost([
        'image' => UploadedFile::fake()->image('a.jpg'),
        'document' => fakePdf('a.pdf'),
    ]));
    $article = Article::sole();

    $this->get("/admin/sections/news/articles/{$article->id}/edit")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('article.ar.title', 'مؤتمر وطني للشغيلة')
            ->where('article.document.name', 'a.pdf'));

    $this->put("/admin/sections/news/articles/{$article->id}", validPost([
        'ar' => ['title' => 'عنوان معدل'],
        'status' => 'draft',
        'remove_document' => '1',
    ]))->assertSessionHasNoErrors();

    $article->refresh()->load('translations', 'media');
    expect($article->translate('ar')->title)->toBe('عنوان معدل')
        ->and($article->translate('ar')->slug)->toBe('مؤتمر-وطني-للشغيلة') // slug stays stable
        ->and($article->status)->toBe(ContentStatus::Draft)
        ->and($article->published_at)->toBeNull()
        ->and($article->getFirstMedia('document'))->toBeNull()
        ->and($article->getFirstMedia('image'))->not->toBeNull();
});

test('posts are scoped to their section in urls', function () {
    $this->actingAs(publicationAdmin());
    $this->post('/admin/sections/news/articles', validPost());
    $article = Article::sole();

    $this->get("/admin/sections/youth/articles/{$article->id}/edit")->assertNotFound();
});

test('structures section has no posts form', function () {
    $this->actingAs(publicationAdmin());

    $this->get('/admin/sections/structures/articles')->assertNotFound();
    $this->get('/admin/sections/structures/articles/create')->assertNotFound();
    $this->post('/admin/sections/structures/articles', validPost())->assertNotFound();
});

test('deleting moves the post to the trash (soft delete)', function () {
    $this->actingAs(publicationAdmin());
    $this->post('/admin/sections/news/articles', validPost());
    $article = Article::sole();

    $this->delete("/admin/sections/news/articles/{$article->id}")
        ->assertRedirect('/admin/sections/news/articles');

    $this->assertSoftDeleted($article);
});

test('accounts without an admin role cannot manage posts', function () {
    $this->actingAs(User::factory()->create());

    $this->get('/admin/sections/news/articles')->assertForbidden();
    $this->post('/admin/sections/news/articles', validPost())->assertForbidden();
});

test('a title without letters still gets a valid slug', function () {
    $this->actingAs(publicationAdmin());

    $this->post('/admin/sections/news/articles', validPost(['ar' => ['title' => '!!! ???']]))
        ->assertSessionHasNoErrors();

    expect(Article::sole()->translate('ar')->slug)->toBe('article');
});
