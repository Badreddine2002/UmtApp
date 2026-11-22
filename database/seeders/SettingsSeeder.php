<?php

namespace Database\Seeders;

use App\Services\SiteSettings;
use Illuminate\Database\Seeder;

/**
 * Initial contact details of the regional office (Béni Mellal-Khénifra).
 * The phone number is a placeholder for display purposes only.
 */
class SettingsSeeder extends Seeder
{
    public function run(SiteSettings $settings): void
    {
        $settings->save([
            'contact.city_ar' => 'بني ملال',
            'contact.city_fr' => 'Béni Mellal',
            'contact.country_ar' => 'المغرب',
            'contact.country_fr' => 'Maroc',
            'contact.phone' => '+212 5 00 00 00 00',
            'social.facebook' => 'https://www.facebook.com/profile.php?id=61596606370872',
            'contact.email' => 'umtbmk@gmail.com',
            'social.instagram' => 'https://www.instagram.com/umtbmk/',
            'social.youtube' => 'https://www.youtube.com/channel/UCDOypj1zZjAhi1YvYYaQNZw',
        ]);
    }
}
