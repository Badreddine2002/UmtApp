<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Spatie\Sluggable\HasSlug;
use Spatie\Sluggable\SlugOptions;

/**
 * @property string $locale
 * @property string $title
 * @property string|null $subtitle
 * @property string $slug
 * @property string|null $body
 */
class ArticleTranslation extends Model
{
    use HasSlug;

    public $timestamps = false;

    protected $fillable = ['title', 'subtitle', 'slug', 'body'];

    /**
     * Arabic slugs keep Arabic letters (empty language = no transliteration),
     * French slugs are ASCII ("Congrès" → "congres"). Unique per locale and
     * never changed after creation (stable URLs).
     */
    public function getSlugOptions(): SlugOptions
    {
        return SlugOptions::create()
            // Titles without any letter/digit (e.g. only symbols) fall back to "article".
            ->generateSlugsFrom(fn (self $model) => preg_match('/[\pL\pN]/u', (string) $model->title) ? $model->title : 'article')
            ->saveSlugsTo('slug')
            ->usingLanguage($this->locale === 'ar' ? '' : (string) $this->locale)
            ->slugsShouldBeNoLongerThan(120)
            ->doNotGenerateSlugsOnUpdate()
            ->extraScope(fn (Builder $query) => $query->where('locale', $this->locale));
    }
}
