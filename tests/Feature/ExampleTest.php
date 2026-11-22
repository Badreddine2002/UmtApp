<?php

use Inertia\Testing\AssertableInertia as Assert;

test('the root url redirects to the arabic homepage by default', function () {
    $this->get('/')->assertRedirect('/ar');
});

test('the root url redirects to french for french-speaking browsers', function () {
    $this->withHeader('Accept-Language', 'fr-FR,fr;q=0.9')
        ->get('/')
        ->assertRedirect('/fr');
});

test('the arabic homepage renders right-to-left', function () {
    $this->get('/ar')
        ->assertOk()
        ->assertSee('dir="rtl"', false)
        ->assertSee('lang="ar"', false)
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/home')
            ->where('locale', 'ar')
            ->where('dir', 'rtl')
            ->where('localeUrls.fr', url('/fr')));
});

test('the french homepage renders left-to-right', function () {
    $this->get('/fr')
        ->assertOk()
        ->assertSee('dir="ltr"', false)
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'fr')
            ->where('dir', 'ltr')
            ->where('localeUrls.ar', url('/ar')));
});

test('unsupported locales return 404', function () {
    $this->get('/en')->assertNotFound();
});

test('the visited language is remembered for non-localized pages', function () {
    $this->get('/fr');

    $this->get(route('login'))
        ->assertInertia(fn (Assert $page) => $page->where('locale', 'fr'));
});
