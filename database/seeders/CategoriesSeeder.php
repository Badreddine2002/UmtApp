<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

/**
 * The site sections, in navigation order. Idempotent (matched by `key`).
 * "structures" (هياكل) has its own module and does not take posts.
 */
class CategoriesSeeder extends Seeder
{
    /**
     * key => [ar name, ar slug, fr name, fr slug, accepts posts]
     *
     * @var array<string, array{0: string, 1: string, 2: string, 3: string, 4: bool}>
     */
    public const SECTIONS = [
        'home' => ['الرئيسية', 'الرئيسية', 'Accueil', 'accueil', true],
        'news' => ['أخبار', 'أخبار', 'Actualités', 'actualites', true],
        'activities' => ['أنشطة', 'أنشطة', 'Activités', 'activites', true],
        'communiques' => ['بلاغات', 'بلاغات', 'Communiqués', 'communiques', true],
        'struggles' => ['نضالات', 'نضالات', 'Luttes', 'luttes', true],
        'social-dialogue' => ['حوار اجتماعي', 'حوار-اجتماعي', 'Dialogue social', 'dialogue-social', true],
        'training' => ['تكوين', 'تكوين', 'Formation', 'formation', true],
        'women' => ['المرأة', 'المرأة', 'Femmes', 'femmes', true],
        'youth' => ['الشباب', 'الشباب', 'Jeunes', 'jeunes', true],
        'partnerships' => ['شراكات', 'شراكات', 'Partenariats', 'partenariats', true],
        'structures' => ['هياكل', 'هياكل', 'Structures', 'structures', false],
        'opinion' => ['رأي', 'رأي', 'Opinion', 'opinion', true],
    ];

    public function run(): void
    {
        $order = 0;

        foreach (self::SECTIONS as $key => [$arName, $arSlug, $frName, $frSlug, $acceptsPosts]) {
            $category = Category::withTrashed()->firstOrNew(['key' => $key]);
            $category->fill([
                'sort_order' => $order++,
                'show_in_nav' => true,
                'accepts_posts' => $acceptsPosts,
                'is_active' => true,
                'ar' => ['name' => $arName, 'slug' => $arSlug],
                'fr' => ['name' => $frName, 'slug' => $frSlug],
            ]);
            $category->save();
        }
    }
}
