<?php

namespace App\Support;

use App\Models\Article;
use App\Models\Category;

/**
 * Public URL paths (percent-encoded, so Arabic slugs are valid everywhere).
 *
 *   section: /ar/أخبار           article: /ar/أخبار/مؤتمر-وطني
 *            /fr/actualites               /fr/actualites/congres-national
 */
final class PublicUrls
{
    public static function home(string $locale): string
    {
        return "/{$locale}";
    }

    public static function category(Category $category, string $locale): string
    {
        if ($category->key === 'home') {
            return self::home($locale);
        }

        $slug = $category->translate($locale)?->slug ?? $category->key;

        return "/{$locale}/".rawurlencode($slug);
    }

    /**
     * Null when the article has no translation in this locale.
     */
    public static function article(Article $article, string $locale): ?string
    {
        $translation = $article->translate($locale);

        if ($translation === null) {
            return null;
        }

        $categorySlug = $article->category->translate($locale)?->slug ?? $article->category->key;

        return "/{$locale}/".rawurlencode($categorySlug).'/'.rawurlencode($translation->slug);
    }

    public static function absolute(?string $path): ?string
    {
        return $path === null ? null : url($path);
    }
}
