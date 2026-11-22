<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Services\PublicContent;
use App\Support\ArticlePresenter;
use App\Support\PublicUrls;
use App\Support\Seo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Article page: /{locale}/{category slug}/{article slug}
 */
class ArticleController extends Controller
{
    public function __invoke(Request $request, PublicContent $content): Response
    {
        $locale = App::getLocale();
        $category = $content->findCategory((string) $request->route('category'), $locale);
        abort_if($category === null || ! $category->accepts_posts, 404);

        $article = $content->findArticle($category, (string) $request->route('article'), $locale);
        abort_if($article === null, 404);

        $this->countView($request, $article->id);

        $data = ArticlePresenter::full($article, $locale);

        // Other language: the article if translated, otherwise its section.
        $alternates = collect(['ar', 'fr'])->mapWithKeys(fn (string $code) => [
            $code => PublicUrls::article($article, $code) ?? PublicUrls::category($category, $code),
        ])->all();
        $translatedAlternates = collect(['ar', 'fr'])->mapWithKeys(fn (string $code) => [
            $code => PublicUrls::article($article, $code),
        ])->all();

        return Inertia::render('public/article', [
            'article' => $data,
            'related' => $content->related($article, $locale),
            'mostRead' => $content->mostRead($locale),
            'localeUrls' => array_map(fn (string $path) => url($path), $alternates),
            'seo' => Seo::make(
                title: (string) $data['title'],
                description: $data['subtitle'] ?? ($data['paragraphs'][0] ?? null),
                path: (string) $data['url'],
                alternates: $translatedAlternates,
                image: $data['image']['large'] ?? null,
                type: 'article',
                publishedAt: $data['published_at'],
            ),
        ]);
    }

    /**
     * One view per article per visitor session. Raw query on purpose: it must
     * not touch `updated_at` nor trigger model events (cache flush).
     */
    private function countView(Request $request, int $articleId): void
    {
        $key = "viewed_articles.{$articleId}";

        if ($request->session()->has($key)) {
            return;
        }

        $request->session()->put($key, true);
        DB::table('articles')->where('id', $articleId)->increment('views_count');
    }
}
