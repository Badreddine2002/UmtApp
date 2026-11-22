<?php

namespace App\Services;

use App\Models\Article;
use App\Models\Category;
use App\Support\ArticlePresenter;
use App\Support\PublicUrls;
use Closure;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Cache;

/**
 * Read side of the public website: navigation, homepage blocks, section
 * listings, article pages. Results are cached and invalidated by bumping a
 * version number whenever content changes (see flush()).
 */
class PublicContent
{
    private const VERSION_KEY = 'public_content_version';

    private const TTL = 300; // seconds — also bounds the delay for scheduled posts

    /**
     * Invalidate every cached public block (called on article/category changes).
     */
    public static function flush(): void
    {
        Cache::forever(self::VERSION_KEY, (int) Cache::get(self::VERSION_KEY, 1) + 1);
    }

    /**
     * @return list<array{key: string, name: string, url: string}>
     */
    public function navigation(string $locale): array
    {
        return $this->remember("nav:{$locale}", fn () => Category::query()
            ->with('translations')
            ->where('is_active', true)
            ->where('show_in_nav', true)
            ->ordered()
            ->get()
            ->map(fn (Category $category) => [
                'key' => $category->key,
                'name' => $category->translate($locale)?->name ?? $category->key,
                'url' => PublicUrls::category($category, $locale),
            ])
            ->all(), 3600);
    }

    /**
     * @return array<string, mixed>
     */
    public function home(string $locale): array
    {
        return $this->remember("home:{$locale}", function () use ($locale) {
            $lead = $this->published($locale)->where('is_featured', true)->first()
                ?? $this->published($locale)->whereHas('category', fn (Builder $q) => $q->where('key', 'home'))->first()
                ?? $this->published($locale)->first();

            $exclude = array_filter([$lead?->id]);

            $sections = $this->postCategories()
                ->reject(fn (Category $category) => $category->key === 'home')
                ->map(fn (Category $category) => [
                    'key' => $category->key,
                    'name' => $category->translate($locale)?->name,
                    'url' => PublicUrls::category($category, $locale),
                    'articles' => $this->cards(
                        $this->published($locale)->where('category_id', $category->id)->limit(4)->get(),
                        $locale,
                    ),
                ])
                ->filter(fn (array $section) => $section['articles'] !== [])
                ->values()
                ->all();

            return [
                'lead' => $lead ? ArticlePresenter::card($lead, $locale) : null,
                'latest' => $this->cards($this->published($locale)->whereKeyNot($exclude)->limit(8)->get(), $locale),
                'sections' => $sections,
                'videos' => $this->cards($this->published($locale)->whereNotNull('video_url')->limit(4)->get(), $locale),
                'breaking' => $this->breaking($locale),
            ];
        });
    }

    /**
     * @return list<array{id: int, title: string|null, url: string|null}>
     */
    public function breaking(string $locale): array
    {
        return $this->published($locale)
            ->where('is_breaking', true)
            ->limit(5)
            ->get()
            ->map(fn (Article $article) => [
                'id' => $article->id,
                'title' => $article->translate($locale)?->title,
                'url' => PublicUrls::article($article, $locale),
            ])
            ->all();
    }

    /**
     * Chronological feed of the latest posts (all sections) for the
     * "آخر الأخبار" side column.
     *
     * @return list<array<string, mixed>>
     */
    public function feed(string $locale, int $limit = 20): array
    {
        return $this->remember("feed:{$locale}", fn () => $this->cards(
            $this->published($locale)->limit($limit)->get(),
            $locale,
        ));
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function mostRead(string $locale): array
    {
        return $this->remember("most-read:{$locale}", fn () => $this->cards(
            $this->published($locale)
                ->reorder()
                ->orderByDesc('views_count')
                ->orderByDesc('published_at')
                ->limit(10)
                ->get(),
            $locale,
        ), 600);
    }

    /**
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function sectionArticles(Category $category, string $locale, int $perPage = 13): LengthAwarePaginator
    {
        return $this->published($locale)
            ->where('category_id', $category->id)
            ->paginate($perPage)
            ->through(fn (Article $article) => ArticlePresenter::card($article, $locale));
    }

    public function findArticle(Category $category, string $slug, string $locale): ?Article
    {
        return $this->published($locale)
            ->with('author')
            ->where('category_id', $category->id)
            ->whereTranslation('slug', $slug, $locale)
            ->first();
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function related(Article $article, string $locale): array
    {
        return $this->cards(
            $this->published($locale)
                ->where('category_id', $article->category_id)
                ->whereKeyNot($article->id)
                ->limit(4)
                ->get(),
            $locale,
        );
    }

    public function findCategory(string $slug, string $locale): ?Category
    {
        return Category::query()
            ->with('translations')
            ->where('is_active', true)
            ->whereTranslation('slug', $slug, $locale)
            ->first();
    }

    /**
     * Published (date reached), translated in $locale, newest first,
     * with everything the presenter needs.
     *
     * @return Builder<Article>
     */
    private function published(string $locale): Builder
    {
        return Article::query()
            ->published()
            ->translatedIn($locale)
            ->with(['translations', 'category.translations', 'media'])
            ->latest('published_at');
    }

    /**
     * @return Collection<int, Category>
     */
    private function postCategories(): Collection
    {
        return Category::query()
            ->with('translations')
            ->where('is_active', true)
            ->where('accepts_posts', true)
            ->ordered()
            ->get();
    }

    /**
     * @param  Collection<int, Article>  $articles
     * @return list<array<string, mixed>>
     */
    private function cards(Collection $articles, string $locale): array
    {
        return $articles->map(fn (Article $article) => ArticlePresenter::card($article, $locale))->values()->all();
    }

    private function remember(string $key, Closure $callback, int $ttl = self::TTL): mixed
    {
        $version = (int) Cache::get(self::VERSION_KEY, 1);

        return Cache::remember("public:v{$version}:{$key}", $ttl, $callback);
    }
}
