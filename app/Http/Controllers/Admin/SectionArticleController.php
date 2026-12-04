<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Articles\SaveArticle;
use App\Enums\ContentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveArticleRequest;
use App\Models\Article;
use App\Models\Category;
use App\Support\ArticlePresenter;
use App\Support\PublicUrls;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

/**
 * Posts of one section: /admin/sections/{section:key}/...
 */
class SectionArticleController extends Controller
{
    public function index(Request $request, Category $section): Response
    {
        $this->authorize('viewAny', Article::class);
        $this->ensureAcceptsPosts($section);

        $articles = $section->articles()
            ->with(['translations', 'media', 'author', 'category.translations'])
            ->latest()
            ->paginate(20)
            ->through(fn (Article $article) => [
                'id' => $article->id,
                'title' => $article->translate('ar')?->title ?? $article->translate('fr')?->title,
                'subtitle' => $article->translate('ar')?->subtitle,
                'locales' => $article->translations->pluck('locale')->values(),
                'status' => $article->status->value,
                'published_at' => $article->published_at?->toIso8601String(),
                'updated_at' => $article->updated_at?->toIso8601String(),
                'thumbnail' => $this->mediaProps($article->getFirstMedia('image'), 'thumb')['url'] ?? null,
                'has_document' => $article->getFirstMedia('document') !== null,
                'has_video' => filled($article->video_url),
                'is_featured' => $article->is_featured,
                'is_breaking' => $article->is_breaking,
                'public_url' => $article->status === ContentStatus::Published ? PublicUrls::article($article, 'ar') : null,
                'author' => $article->author?->name,
            ]);

        return Inertia::render('admin/sections/index', [
            'section' => $this->sectionProps($section),
            'articles' => $articles,
        ]);
    }

    public function create(Category $section): Response
    {
        $this->authorize('create', Article::class);
        $this->ensureAcceptsPosts($section);

        return Inertia::render('admin/sections/form', [
            'section' => $this->sectionProps($section),
            'article' => null,
        ]);
    }

    public function store(SaveArticleRequest $request, Category $section, SaveArticle $saveArticle): RedirectResponse
    {
        $this->ensureAcceptsPosts($section);

        $saveArticle->handle(
            new Article,
            $section,
            $request->validated(),
            $request->user(),
            $request->file('image'),
            $request->file('document'),
        );

        return to_route('admin.sections.articles.index', $section)
            ->with('success', __('admin.article_saved'));
    }

    public function edit(Category $section, Article $article): Response
    {
        $this->authorize('update', $article);
        $article->load(['translations', 'media']);

        $translation = fn (string $locale) => [
            'title' => $article->translate($locale, false)?->title ?? '',
            'subtitle' => $article->translate($locale, false)?->subtitle ?? '',
            'body' => $article->translate($locale, false)?->body ?? '',
        ];

        return Inertia::render('admin/sections/form', [
            'section' => $this->sectionProps($section),
            'article' => [
                'id' => $article->id,
                'status' => $article->status->value,
                'video_url' => $article->video_url ?? '',
                'is_featured' => $article->is_featured,
                'is_breaking' => $article->is_breaking,
                'published_at' => $article->published_at?->toIso8601String(),
                'ar' => $translation('ar'),
                'fr' => $translation('fr'),
                'image' => $this->mediaProps($article->getFirstMedia('image'), 'thumb'),
                'document' => $this->mediaProps($article->getFirstMedia('document')),
            ],
        ]);
    }

    public function update(SaveArticleRequest $request, Category $section, Article $article, SaveArticle $saveArticle): RedirectResponse
    {
        $saveArticle->handle(
            $article,
            $section,
            $request->validated(),
            $request->user(),
            $request->file('image'),
            $request->file('document'),
        );

        return to_route('admin.sections.articles.index', $section)
            ->with('success', __('admin.article_saved'));
    }

    /**
     * Soft delete: the post goes to the trash (restorable). Permanent
     * deletion is reserved to the super admin (trash screen, phase 4).
     */
    public function destroy(Category $section, Article $article): RedirectResponse
    {
        $this->authorize('delete', $article);

        $article->delete();

        return to_route('admin.sections.articles.index', $section)
            ->with('success', __('admin.article_deleted'));
    }

    private function ensureAcceptsPosts(Category $section): void
    {
        abort_unless($section->accepts_posts, 404);
    }

    /**
     * @return array{key: string, name_ar: string, name_fr: string|null}
     */
    private function sectionProps(Category $section): array
    {
        return [
            'key' => $section->key,
            'name_ar' => $section->translate('ar')?->name ?? $section->key,
            'name_fr' => $section->translate('fr')?->name,
        ];
    }

    /**
     * @return array{url: string, name: string, size: int}|null
     */
    private function mediaProps(?Media $media, string $conversion = ''): ?array
    {
        if ($media === null) {
            return null;
        }

        return [
            'url' => ArticlePresenter::mediaUrl($media, $conversion),
            'name' => $media->name.'.'.$media->extension, // original name, not the random stored one
            'size' => $media->size,
        ];
    }
}
