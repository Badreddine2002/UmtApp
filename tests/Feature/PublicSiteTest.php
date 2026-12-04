<?php

use App\Actions\Articles\SaveArticle;
use App\Models\Article;
use App\Models\Category;
use Database\Seeders\CategoriesSeeder;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Storage::fake('article-media');
    $this->seed(CategoriesSeeder::class);
    $this->editor = publicationAdmin();
});

/**
 * Creates a post through the same action the dashboard uses.
 */
function publishPost(string $section, array $data = []): Article
{
    $category = Category::where('key', $section)->firstOrFail();

    return app(SaveArticle::class)->handle(new Article, $category, array_replace_recursive([
        'ar' => ['title' => 'خبر تجريبي', 'subtitle' => 'ملخص', 'body' => "فقرة 1\nفقرة 2"],
        'fr' => ['title' => null],
        'status' => 'published',
    ], $data), test()->editor);
}

test('the public navigation comes from the sections table', function () {
    $this->get('/ar')->assertInertia(fn (Assert $page) => $page
        ->has('navigation', 12)
        ->where('navigation.0.name', 'الرئيسية')
        ->where('navigation.0.url', '/ar')
        ->where('navigation.1.url', '/ar/'.rawurlencode('أخبار'))
        ->where('navigation.10.name', 'هياكل')
        ->where('navigation.11.name', 'رأي'));

    $this->get('/fr')->assertInertia(fn (Assert $page) => $page
        ->where('navigation.1.name', 'Actualités')
        ->where('navigation.1.url', '/fr/actualites'));
});

test('a post published in the dashboard appears on the homepage', function () {
    $post = publishPost('news', ['ar' => ['title' => 'مؤتمر وطني']]);

    $this->get('/ar')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('public/home')
        ->where('lead.id', $post->id)
        ->where('lead.title', 'مؤتمر وطني')
        ->where('lead.category.name', 'أخبار')
        ->where('seo.title', 'الاتحاد المغربي للشغل'));
});

test('featured posts lead, breaking posts feed the ticker', function () {
    publishPost('news', ['ar' => ['title' => 'عادي']]);
    $featured = publishPost('activities', ['ar' => ['title' => 'رئيسي'], 'is_featured' => true]);
    $breaking = publishPost('communiques', ['ar' => ['title' => 'عاجل جدا'], 'is_breaking' => true]);

    $this->get('/ar')->assertInertia(fn (Assert $page) => $page
        ->where('lead.id', $featured->id)
        ->has('breaking', 1)
        ->where('breaking.0.id', $breaking->id));
});

test('drafts and scheduled posts are not public', function () {
    publishPost('news', ['ar' => ['title' => 'مسودة'], 'status' => 'draft']);
    $scheduled = publishPost('news', ['ar' => ['title' => 'مبرمج']]);
    $scheduled->forceFill(['published_at' => now()->addDay()])->saveQuietly();

    $this->get('/ar')->assertInertia(fn (Assert $page) => $page->where('lead', null));
    $this->get('/ar/'.rawurlencode('أخبار'))->assertInertia(fn (Assert $page) => $page->has('articles.data', 0));
});

test('section page lists its posts and links to the other language', function () {
    $post = publishPost('news', ['fr' => ['title' => 'Congrès']]);
    publishPost('youth');

    $this->get('/ar/'.rawurlencode('أخبار'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/section')
            ->where('section.key', 'news')
            ->has('articles.data', 1)
            ->where('articles.data.0.id', $post->id)
            ->where('localeUrls.fr', url('/fr/actualites')));
});

test('french pages only list posts that have a french version', function () {
    publishPost('news', ['ar' => ['title' => 'عربي فقط']]);
    $bilingual = publishPost('news', ['fr' => ['title' => 'Version française']]);

    $this->get('/fr/actualites')->assertInertia(fn (Assert $page) => $page
        ->has('articles.data', 1)
        ->where('articles.data.0.title', 'Version française')
        ->where('articles.data.0.id', $bilingual->id));
});

test('article page shows the full post with seo and counts one view per session', function () {
    $post = publishPost('news', [
        'ar' => ['title' => 'مؤتمر وطني للشغيلة'],
        'video_url' => 'https://youtu.be/dQw4w9WgXcQ',
    ]);
    $url = '/ar/'.rawurlencode('أخبار').'/'.rawurlencode('مؤتمر-وطني-للشغيلة');

    $this->get($url)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/article')
            ->where('article.title', 'مؤتمر وطني للشغيلة')
            ->where('article.paragraphs', ['فقرة 1', 'فقرة 2'])
            ->where('article.video_embed_url', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
            ->where('seo.type', 'article')
            ->where('seo.canonical', url($url))
            ->where('localeUrls.fr', url('/fr/actualites')));

    $this->get($url);

    expect($post->fresh()->views_count)->toBe(1);
});

test('unknown sections and articles return 404', function () {
    publishPost('news');

    $this->get('/ar/'.rawurlencode('غير-موجود'))->assertNotFound();
    $this->get('/ar/'.rawurlencode('أخبار').'/'.rawurlencode('غير-موجود'))->assertNotFound();
    // An article cannot be reached through another section.
    $this->get('/ar/'.rawurlencode('الشباب').'/'.rawurlencode('خبر-تجريبي'))->assertNotFound();
});

test('editing a post in the dashboard refreshes the cached homepage', function () {
    $post = publishPost('news', ['ar' => ['title' => 'العنوان الأول']]);
    $this->get('/ar')->assertInertia(fn (Assert $page) => $page->where('lead.title', 'العنوان الأول'));

    app(SaveArticle::class)->handle($post, $post->category, [
        'ar' => ['title' => 'العنوان الجديد'],
        'status' => 'published',
    ], $this->editor);

    $this->get('/ar')->assertInertia(fn (Assert $page) => $page->where('lead.title', 'العنوان الجديد'));
});

test('structures section shows a coming-soon page', function () {
    $this->get('/ar/'.rawurlencode('هياكل'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('section.accepts_posts', false)
            ->where('articles', null));
});

test('home and section pages get the latest-news timeline for the side column', function () {
    $older = publishPost('youth', ['ar' => ['title' => 'أقدم']]);
    $older->forceFill(['published_at' => now()->subHour()])->saveQuietly();
    $newest = publishPost('news', ['ar' => ['title' => 'الأحدث']]);

    $this->get('/ar')->assertInertia(fn (Assert $page) => $page
        ->has('feed', 2)
        ->where('feed.0.id', $newest->id)
        ->where('feed.1.id', $older->id));

    $this->get('/ar/'.rawurlencode('أخبار'))->assertInertia(fn (Assert $page) => $page
        ->has('feed', 2));
});
