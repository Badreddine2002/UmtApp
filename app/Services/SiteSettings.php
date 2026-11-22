<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Editable site settings. Values stored in the `settings` table override
 * the defaults from config/umt.php (and .env). Cached forever, flushed on save.
 */
class SiteSettings
{
    private const CACHE_KEY = 'site_settings';

    /**
     * Every editable key with its default value.
     *
     * @return array<string, string|null>
     */
    public function defaults(): array
    {
        return [
            'contact.city_ar' => config('umt.contact.city_ar'),
            'contact.city_fr' => config('umt.contact.city_fr'),
            'contact.country_ar' => config('umt.contact.country_ar'),
            'contact.country_fr' => config('umt.contact.country_fr'),
            'contact.phone' => config('umt.contact.phone'),
            'contact.email' => config('umt.contact.email'),
            'social.facebook' => config('umt.social.facebook'),
            'social.instagram' => config('umt.social.instagram'),
            'social.youtube' => config('umt.social.youtube'),
        ];
    }

    /**
     * @return array<string, string|null>
     */
    public function all(): array
    {
        $stored = Cache::rememberForever(self::CACHE_KEY, fn () => Setting::query()
            ->pluck('value', 'key')
            ->all());

        return array_replace($this->defaults(), array_intersect_key($stored, $this->defaults()));
    }

    public function get(string $key, ?string $default = null): ?string
    {
        return $this->all()[$key] ?? $default;
    }

    /**
     * @param  array<string, string|null>  $values  known keys only
     */
    public function save(array $values): void
    {
        $values = array_intersect_key($values, $this->defaults());

        DB::transaction(function () use ($values) {
            foreach ($values as $key => $value) {
                Setting::updateOrCreate(['key' => $key], ['value' => $value === '' ? null : $value]);
            }
        });

        Cache::forget(self::CACHE_KEY);
        PublicContent::flush();
    }

    /**
     * Public contact block for the current locale (shared Inertia prop).
     *
     * @return array{city: string|null, country: string|null, phone: string|null, email: string|null, social: array<string, string>}
     */
    public function publicInfo(string $locale): array
    {
        $all = $this->all();

        return [
            'city' => $all["contact.city_{$locale}"] ?? null,
            'country' => $all["contact.country_{$locale}"] ?? null,
            'phone' => $all['contact.phone'] ?? null,
            'email' => $all['contact.email'] ?? null,
            'social' => array_filter([
                'facebook' => $all['social.facebook'] ?? null,
                'instagram' => $all['social.instagram'] ?? null,
                'youtube' => $all['social.youtube'] ?? null,
            ]),
        ];
    }
}
