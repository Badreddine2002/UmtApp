<?php

namespace App\Models;

use App\Services\PublicContent;
use Astrotomic\Translatable\Contracts\Translatable as TranslatableContract;
use Astrotomic\Translatable\Translatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * A site section (الرئيسية، أخبار، أنشطة …), identified in code by `key`.
 *
 * @property string $key
 * @property bool $accepts_posts
 */
class Category extends Model implements TranslatableContract
{
    use SoftDeletes, Translatable;

    /** @var list<string> */
    public array $translatedAttributes = ['name', 'slug', 'description'];

    protected $fillable = ['key', 'sort_order', 'show_in_nav', 'accepts_posts', 'is_active'];

    protected static function booted(): void
    {
        $flush = fn () => PublicContent::flush();

        static::saved($flush);
        static::deleted($flush);
    }

    protected function casts(): array
    {
        return [
            'show_in_nav' => 'boolean',
            'accepts_posts' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<Article, $this>
     */
    public function articles(): HasMany
    {
        return $this->hasMany(Article::class);
    }

    /**
     * @param  Builder<Category>  $query
     */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('sort_order');
    }
}
