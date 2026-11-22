<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Builds the `seo` page prop rendered by <SeoHead> (title, description,
 * canonical, hreflang alternates, Open Graph / Twitter card).
 */
final class Seo
{
    /**
     * @param  array<string, string|null>  $alternates  locale => path (null = no version in that locale)
     * @return array<string, mixed>
     */
    public static function make(
        string $title,
        ?string $description,
        string $path,
        array $alternates = [],
        ?string $image = null,
        string $type = 'website',
        ?string $publishedAt = null,
    ): array {
        return [
            'title' => $title,
            'description' => $description ? Str::limit(trim($description), 160) : __('site.description'),
            'canonical' => PublicUrls::absolute($path),
            'alternates' => collect($alternates)
                ->filter()
                ->map(fn (string $alternatePath) => PublicUrls::absolute($alternatePath))
                ->all(),
            'image' => $image ?? url('/images/brand/umt-logo-640.png'),
            'type' => $type,
            'published_at' => $publishedAt,
        ];
    }
}
