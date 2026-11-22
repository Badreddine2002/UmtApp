<?php

use Database\Seeders\SettingsSeeder;
use Inertia\Testing\AssertableInertia as Assert;

$valid = [
    'contact__city_ar' => 'بني ملال',
    'contact__city_fr' => 'Béni Mellal',
    'contact__country_ar' => 'المغرب',
    'contact__country_fr' => 'Maroc',
    'contact__phone' => '+212 5 00 00 00 00',
    'contact__email' => 'contact@example.org',
    'social__facebook' => 'https://www.facebook.com/umt',
    'social__youtube' => '',
    'social__instagram' => '',
];

test('the seeded city is Béni Mellal on the public site', function () {
    $this->seed(SettingsSeeder::class);

    $this->get('/ar')->assertInertia(fn (Assert $page) => $page
        ->where('site.city', 'بني ملال')
        ->where('site.country', 'المغرب')
        ->where('site.phone', '+212 5 00 00 00 00'));

    $this->get('/fr')->assertInertia(fn (Assert $page) => $page
        ->where('site.city', 'Béni Mellal'));
});

test('super admin can edit the site settings and the site shows them', function () use ($valid) {
    $this->actingAs(superAdmin());

    $this->get('/admin/site-settings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/site-settings'));

    $this->put('/admin/site-settings', [...$valid, 'contact__city_ar' => 'خنيفرة'])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/site-settings');

    $this->get('/ar')->assertInertia(fn (Assert $page) => $page
        ->where('site.city', 'خنيفرة')
        ->where('site.social', ['facebook' => 'https://www.facebook.com/umt']));
});

test('site settings are validated', function () use ($valid) {
    $this->actingAs(superAdmin());

    $this->put('/admin/site-settings', [
        ...$valid,
        'contact__city_ar' => '',
        'contact__phone' => 'call me <script>',
        'contact__email' => 'not-an-email',
        'social__instagram' => 'javascript:alert(1)',
    ])->assertSessionHasErrors(['contact__city_ar', 'contact__phone', 'contact__email', 'social__instagram']);
});

test('publication admins cannot open or change the site settings', function () use ($valid) {
    $this->actingAs(publicationAdmin());

    $this->get('/admin/site-settings')->assertForbidden();
    $this->put('/admin/site-settings', $valid)->assertForbidden();
});
