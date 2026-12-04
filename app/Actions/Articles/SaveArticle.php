<?php

namespace App\Actions\Articles;

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\Category;
use App\Models\User;
use App\Services\PublicContent;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

/**
 * Creates or updates a post with its translations and files.
 */
class SaveArticle
{
    /**
     * @param  array{
     *     ar: array{title: string, subtitle?: string|null, body?: string|null},
     *     fr?: array{title?: string|null, subtitle?: string|null, body?: string|null},
     *     video_url?: string|null,
     *     status: string,
     *     is_featured?: bool,
     *     is_breaking?: bool,
     *     remove_image?: bool,
     *     remove_document?: bool,
     * }  $data
     */
    public function handle(
        Article $article,
        Category $category,
        array $data,
        User $user,
        ?UploadedFile $image = null,
        ?UploadedFile $document = null,
    ): Article {
        return DB::transaction(function () use ($article, $category, $data, $user, $image, $document) {
            $status = ContentStatus::from($data['status']);
            $isNew = ! $article->exists;

            $article->category_id = $category->id;
            $article->video_url = $data['video_url'] ?? null;
            $article->is_featured = (bool) ($data['is_featured'] ?? false);
            $article->is_breaking = (bool) ($data['is_breaking'] ?? false);
            $article->status = $status;
            $article->published_at = match ($status) {
                // Keep an existing (possibly future = scheduled) date, otherwise publish now.
                ContentStatus::Published => $article->published_at ?? now(),
                ContentStatus::Draft => null,
                ContentStatus::Archived => $article->published_at,
            };

            if ($isNew) {
                $article->author_id = $user->id;
            }
            $article->updated_by = $user->id;

            $article->fill(['ar' => $this->clean($data['ar'])]);

            $french = $this->clean($data['fr'] ?? []);
            if (filled($french['title'] ?? null)) {
                $article->fill(['fr' => $french]);
            }

            $article->save();

            // French removed on edit → delete that translation.
            if (! $isNew && blank($french['title'] ?? null) && $article->hasTranslation('fr')) {
                $article->deleteTranslations('fr');
            }

            $this->syncFile($article, 'image', $image, (bool) ($data['remove_image'] ?? false));
            $this->syncFile($article, 'document', $document, (bool) ($data['remove_document'] ?? false));

            // Files are attached after save(): refresh the public cache again.
            PublicContent::flush();

            return $article;
        });
    }

    /**
     * Trim values and strip any HTML (the text field is plain text; it will
     * become sanitized rich text with the TipTap editor).
     *
     * @param  array<string, string|null>  $fields
     * @return array<string, string|null>
     */
    private function clean(array $fields): array
    {
        return collect(['title', 'subtitle', 'body'])
            ->mapWithKeys(function (string $key) use ($fields) {
                $value = trim(strip_tags((string) ($fields[$key] ?? '')));

                return [$key => $value === '' ? null : $value];
            })
            ->all();
    }

    private function syncFile(Article $article, string $collection, ?UploadedFile $file, bool $remove): void
    {
        if ($file !== null) {
            // Single-file collections replace the previous file automatically.
            $article->addMedia($file)
                ->usingFileName($this->safeFileName($file))
                ->storingConversionsOnDisk('article-media')
                ->toMediaCollection($collection, 'article-media');

            return;
        }

        if ($remove) {
            $article->clearMediaCollection($collection);
        }
    }

    /**
     * Random stored name (keeps the extension) so uploads can't collide or
     * leak personal file names in URLs; the original name stays in `media.name`.
     */
    private function safeFileName(UploadedFile $file): string
    {
        // Extension from the detected content type, not the client-supplied name.
        $extension = $file->guessExtension() ?? strtolower($file->getClientOriginalExtension());

        return bin2hex(random_bytes(12)).'.'.$extension;
    }
}
