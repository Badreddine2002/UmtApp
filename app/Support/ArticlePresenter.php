<?php

namespace App\Support;

use App\Models\Article;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

/**
 * Shapes articles into plain arrays for public pages (cache-friendly).
 * Expects `translations`, `category.translations` and `media` eager loaded.
 */
final class ArticlePresenter
{
    /**
     * @return array<string, mixed>
     */
    public static function card(Article $article, string $locale): array
    {
        $translation = $article->translate($locale);

        return [
            'id' => $article->id,
            'title' => $translation?->title,
            'subtitle' => $translation?->subtitle,
            'url' => PublicUrls::article($article, $locale),
            'image' => self::image($article->getFirstMedia('image')),
            'category' => [
                'key' => $article->category->key,
                'name' => $article->category->translate($locale)?->name,
                'url' => PublicUrls::category($article->category, $locale),
            ],
            'published_at' => $article->published_at?->toIso8601String(),
            'has_video' => filled($article->video_url),
            'has_document' => $article->getFirstMedia('document') !== null,
        ];
    }

    /**
     * Full article (article page).
     *
     * @return array<string, mixed>
     */
    public static function full(Article $article, string $locale): array
    {
        $translation = $article->translate($locale);
        $body = (string) ($translation?->body ?? '');
        $document = $article->getFirstMedia('document');

        return [
            ...self::card($article, $locale),
            // Plain text → paragraphs (split on blank lines or line breaks).
            'paragraphs' => array_values(array_filter(
                array_map('trim', preg_split('/\R+/u', $body) ?: []),
                fn (string $paragraph) => $paragraph !== '',
            )),
            'reading_time' => self::readingTime(($translation?->title ?? '').' '.$body),
            'video_embed_url' => $article->videoEmbedUrl(),
            'document' => $document ? [
                'url' => self::mediaUrl($document),
                'name' => $document->name.'.'.$document->extension,
                'size' => $document->size,
                'extension' => strtoupper($document->extension),
            ] : null,
            'author' => $article->author?->name,
            'updated_at' => $article->updated_at?->toIso8601String(),
        ];
    }

    /**
     * Minutes, at ~200 words per minute (Arabic & French news copy).
     */
    public static function readingTime(string $text): int
    {
        $words = preg_split('/\s+/u', trim($text), -1, PREG_SPLIT_NO_EMPTY) ?: [];

        return max(1, (int) ceil(count($words) / 200));
    }

    /**
     * @return array{thumb: string, card: string, large: string}|null
     */
    private static function image(?Media $media): ?array
    {
        if ($media === null) {
            return null;
        }

        $url = fn (string $conversion) => self::mediaUrl($media, $conversion);

        return [
            'thumb' => $url('thumb'),
            'card' => $url('card'),
            'large' => $url('large'),
        ];
    }

    public static function mediaUrl(Media $media, string $conversion = ''): string
    {
        $parameters = ['media' => $media->getKey()];

        if ($conversion !== '' && $media->hasGeneratedConversion($conversion)) {
            $parameters['conversion'] = $conversion;
        }

        return route('articles.media', $parameters, absolute: false);
    }
}
