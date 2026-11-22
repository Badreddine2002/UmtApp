<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Site sections (الرئيسية، أخبار، أنشطة …). Each one is a category with a
 * stable `key` used in code and translated name/slug per locale.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('key', 50)->unique();
            $table->unsignedSmallInteger('sort_order')->default(0)->index();
            $table->boolean('show_in_nav')->default(true);
            $table->boolean('accepts_posts')->default(true); // false for "هياكل"
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('category_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->char('locale', 2);
            $table->string('name', 120);
            $table->string('slug', 150);
            $table->text('description')->nullable();

            $table->unique(['category_id', 'locale']);
            $table->unique(['locale', 'slug']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('category_translations');
        Schema::dropIfExists('categories');
    }
};
