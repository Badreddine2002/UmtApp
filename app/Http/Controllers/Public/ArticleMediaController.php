<?php

namespace App\Http\Controllers\Public;

use App\Models\Article;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ArticleMediaController
{
    public function __invoke(Request $request, Media $media, string $conversion = ''): StreamedResponse
    {
        abort_unless($media->model_type === (new Article)->getMorphClass(), 404);
        abort_unless(in_array($media->collection_name, ['image', 'document'], true), 404);

        $article = $media->model;
        abort_unless($article instanceof Article, 404);
        $published = Article::query()->published()->whereKey($article->getKey())->exists();
        $user = $request->user();
        abort_unless($published || ($user?->can('admin.access') && $user->can('update', $article)), 404);
        abort_if($conversion !== '' && ! $media->hasGeneratedConversion($conversion), 404);

        $disk = Storage::disk($conversion === '' ? $media->disk : $media->conversions_disk);
        $path = $media->getPathRelativeToRoot($conversion);
        abort_unless($disk->exists($path), 404);

        return $disk->response($path, $media->file_name, [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
            'Content-Type' => $conversion === '' ? $media->mime_type : 'image/webp',
        ], $media->collection_name === 'document' ? 'attachment' : 'inline');
    }
}
