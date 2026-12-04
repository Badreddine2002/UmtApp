<?php

namespace App\Models;

use App\Enums\ContentStatus;
use App\Services\PublicContent;
use App\Support\VideoUrl;
use Astrotomic\Translatable\Contracts\Translatable as TranslatableContract;
use Astrotomic\Translatable\Translatable;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Image\Enums\Fit;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

/**
 * A post published in a section (category).
 *
 * @property int $category_id
 * @property ContentStatus $status
 * @property CarbonImmutable|null $published_at
 * @property string|null $video_url
 */
class Article extends Model implements HasMedia, TranslatableContract
{
    use InteractsWithMedia, LogsActivity, SoftDeletes, Translatable;

    public const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

    public const DOCUMENT_MIMES = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    /** @var list<string> */
    public array $translatedAttributes = ['title', 'subtitle', 'slug', 'body'];

    protected $fillable = ['category_id', 'status', 'published_at', 'video_url', 'is_featured', 'is_breaking'];

    /**
     * Any change refreshes the cached public pages.
     */
    protected static function booted(): void
    {
        $flush = fn () => PublicContent::flush();

        static::saved($flush);
        static::deleted($flush);
        static::restored($flush);
    }

    protected function casts(): array
    {
        return [
            'status' => ContentStatus::class,
            'published_at' => 'datetime',
            'is_featured' => 'boolean',
            'is_breaking' => 'boolean',
            'views_count' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    /**
     * Visible on the public site: published and publication date reached
     * (a future date = scheduled).
     *
     * @param  Builder<Article>  $query
     */
    public function scopePublished(Builder $query): void
    {
        $query->where('status', ContentStatus::Published)
            ->where('published_at', '<=', now());
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('image')
            ->useDisk('article-media')
            ->singleFile()
            ->acceptsMimeTypes(self::IMAGE_MIMES);

        $this->addMediaCollection('document')
            ->useDisk('article-media')
            ->singleFile()
            ->acceptsMimeTypes(self::DOCUMENT_MIMES);
    }

    /**
     * WebP renditions of the image: 16:9 thumbnail and a large version.
     * Generated synchronously for now (no queue worker needed in dev).
     */
    public function registerMediaConversions(?Media $media = null): void
    {
        $this->addMediaConversion('thumb')
            ->fit(Fit::Crop, 480, 270)
            ->format('webp')
            ->performOnCollections('image')
            ->nonQueued();

        $this->addMediaConversion('card')
            ->fit(Fit::Crop, 960, 540)
            ->format('webp')
            ->performOnCollections('image')
            ->nonQueued();

        $this->addMediaConversion('large')
            ->fit(Fit::Max, 1600, 1600)
            ->format('webp')
            ->performOnCollections('image')
            ->nonQueued();
    }

    /**
     * Privacy-friendly embed URL for YouTube / Vimeo links, or null.
     */
    public function videoEmbedUrl(): ?string
    {
        return VideoUrl::embed($this->video_url);
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('articles')
            ->logOnly(['status', 'published_at', 'category_id', 'video_url'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }
}
