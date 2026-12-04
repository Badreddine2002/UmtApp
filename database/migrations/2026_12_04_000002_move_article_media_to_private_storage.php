<?php

use App\Models\Article;
use App\Services\PublicContent;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

return new class extends Migration
{
    public function up(): void
    {
        $public = Storage::disk('public');
        $private = Storage::disk('article-media');
        File::ensureDirectoryExists($private->path(''));

        DB::table('media')->where('model_type', (new Article)->getMorphClass())
            ->where('disk', 'public')->where('conversions_disk', 'public')
            ->chunkById(100, function ($rows) use ($public, $private): void {
                foreach ($rows as $row) {
                    $directory = (string) $row->id;
                    $source = $public->path($directory);
                    $target = $private->path($directory);

                    if (is_dir($source) && ! File::moveDirectory($source, $target)) {
                        throw new RuntimeException("Could not move article media {$row->id} into private storage.");
                    }

                    DB::table('media')->where('id', $row->id)
                        ->update(['disk' => 'article-media', 'conversions_disk' => 'article-media']);
                }
            });

        PublicContent::flush();
    }

    public function down(): void
    {
        // Keep article media private during rollback.
    }
};
