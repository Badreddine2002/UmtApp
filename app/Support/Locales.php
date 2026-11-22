<?php

namespace App\Support;

/**
 * Small helper around config('umt.locales').
 */
final class Locales
{
    /**
     * @return list<string>
     */
    public static function codes(): array
    {
        return array_keys(config('umt.locales'));
    }

    public static function default(): string
    {
        return config('umt.default_locale', 'ar');
    }

    public static function isSupported(?string $locale): bool
    {
        return $locale !== null && array_key_exists($locale, config('umt.locales'));
    }

    public static function direction(string $locale): string
    {
        return config("umt.locales.$locale.dir", 'rtl');
    }

    /**
     * Regex used to constrain the {locale} route parameter.
     */
    public static function routePattern(): string
    {
        return implode('|', self::codes());
    }

    /**
     * @return list<array{code: string, name: string, dir: string, regional: string}>
     */
    public static function all(): array
    {
        return collect(config('umt.locales'))
            ->map(fn (array $locale, string $code) => ['code' => $code, ...$locale])
            ->values()
            ->all();
    }
}
