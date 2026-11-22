<?php

use Inertia\Testing\AssertableInertia as Assert;

$superAdminOnlyModules = [
    'users' => 'admin/users/index',
    'messages' => 'admin/messages/index',
    'subscribers' => 'admin/subscribers/index',
    'activity-log' => 'admin/activity-log/index',
];

test('super admin can open every administration module', function () use ($superAdminOnlyModules) {
    $this->actingAs(superAdmin());

    foreach ($superAdminOnlyModules as $path => $component) {
        $this->get("/admin/{$path}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component($component));
    }
});

test('the structures module is still a placeholder', function () {
    $this->actingAs(superAdmin())
        ->get('/admin/structures')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/module-placeholder')
            ->where('module', 'structures'));
});

test('publication admin can open the structures module', function () {
    $this->actingAs(publicationAdmin())
        ->get('/admin/structures')
        ->assertOk();
});

test('publication admin is forbidden from super-admin modules', function () use ($superAdminOnlyModules) {
    $this->actingAs(publicationAdmin());

    foreach (array_keys($superAdminOnlyModules) as $path) {
        $this->get("/admin/{$path}")->assertForbidden();
    }

    $this->get('/admin/users/create')->assertForbidden();
    $this->get('/admin/subscribers/export')->assertForbidden();
});

test('guests are redirected to login from any module', function () {
    $this->get('/admin/structures')->assertRedirect(route('login'));
    $this->get('/admin/users')->assertRedirect(route('login'));
    $this->get('/admin/sections/news/articles')->assertRedirect(route('login'));
});
