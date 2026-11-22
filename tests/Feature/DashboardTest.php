<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $this->get(route('admin.dashboard'))->assertRedirect(route('login'));
});

test('super admin can visit the dashboard', function () {
    $this->actingAs(superAdmin())
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('auth.isSuperAdmin', true)
            ->where('auth.roles', ['super_admin']));
});

test('publication admin can visit the dashboard', function () {
    $this->actingAs(publicationAdmin())
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('auth.isSuperAdmin', false)
            ->where('auth.roles', ['publication_admin']));
});

test('users without an admin role are forbidden', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('admin.dashboard'))
        ->assertForbidden();
});
