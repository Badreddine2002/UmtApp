<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Supported locales
    |--------------------------------------------------------------------------
    |
    | The first locale is the default one (used when "/" is visited).
    | "regional" is the BCP-47 tag used for Intl date/number formatting.
    |
    */

    'locales' => [
        'ar' => ['name' => 'العربية', 'dir' => 'rtl', 'regional' => 'ar-MA'],
        'fr' => ['name' => 'Français', 'dir' => 'ltr', 'regional' => 'fr-MA'],
    ],

    'default_locale' => 'ar',

    /*
    | Timezone used to display dates on the public site and in the admin.
    */
    'display_timezone' => 'Africa/Casablanca',

    /*
    |--------------------------------------------------------------------------
    | Contact & social links
    |--------------------------------------------------------------------------
    |
    | Temporary source until the "site settings" module (phase 4) stores them
    | in the database. Empty values are simply not displayed.
    |
    */

    'contact' => [
        'city_ar' => env('UMT_CITY_AR', 'بني ملال'),
        'city_fr' => env('UMT_CITY_FR', 'Béni Mellal'),
        'country_ar' => env('UMT_COUNTRY_AR', 'المغرب'),
        'country_fr' => env('UMT_COUNTRY_FR', 'Maroc'),
        'phone' => env('UMT_PHONE'),
        'email' => env('UMT_EMAIL', 'umtbmk@gmail.com'),
    ],

    'social' => [
        'facebook' => env('UMT_FACEBOOK_URL', 'https://www.facebook.com/profile.php?id=61596606370872'),
        'instagram' => env('UMT_INSTAGRAM_URL', 'https://www.instagram.com/umtbmk/'),
        'youtube' => env('UMT_YOUTUBE_URL', 'https://www.youtube.com/channel/UCDOypj1zZjAhi1YvYYaQNZw'),
    ],

];
