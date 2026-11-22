<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Services\PublicContent;
use App\Support\PublicUrls;
use App\Support\Seo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Section page: /{locale}/{category slug}
 */
class SectionController extends Controller
{
    public function __invoke(Request $request, PublicContent $content): Response|RedirectResponse
    {
        $locale = App::getLocale();
        $category = $content->findCategory((string) $request->route('category'), $locale);

        abort_if($category === null, 404);

        if ($category->key === 'home') {
            return redirect(PublicUrls::home($locale), 301);
        }

        $alternates = [
            'ar' => PublicUrls::category($category, 'ar'),
            'fr' => PublicUrls::category($category, 'fr'),
        ];

        $name = $category->translate($locale)?->name ?? $category->key;

        return Inertia::render('public/section', [
            'section' => [
                'key' => $category->key,
                'name' => $name,
                'url' => PublicUrls::category($category, $locale),
                'accepts_posts' => $category->accepts_posts,
            ],
            'articles' => $category->accepts_posts
                ? $content->sectionArticles($category, $locale)
                : null,
            'mostRead' => $content->mostRead($locale),
            'feed' => $content->feed($locale),
            'localeUrls' => array_map(fn (string $path) => url($path), $alternates),
            'seo' => Seo::make(
                title: $name,
                description: __('site.section_description', ['section' => $name]),
                path: PublicUrls::category($category, $locale),
                alternates: $alternates,
            ),
        ]);
    }
}
