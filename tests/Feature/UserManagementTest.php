<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

$newUser = [
    'name' => 'مسؤول جديد',
    'email' => 'new.editor@umt.test',
    'password' => 'Secret-pass-2026',
    'password_confirmation' => 'Secret-pass-2026',
    'role' => 'publication_admin',
    'is_active' => true,
    'locale' => 'ar',
];

test('super admin sees and searches the accounts', function () {
    $admin = superAdmin(['name' => 'Admin Principal']);
    publicationAdmin(['name' => 'Rédacteur Un', 'email' => 'redac@umt.test']);

    $this->actingAs($admin)
        ->get('/admin/users?search=redac')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/users/index')
            ->has('users.data', 1)
            ->where('users.data.0.email', 'redac@umt.test')
            ->where('users.data.0.role', 'publication_admin'));
});

test('super admin can create a publication admin', function () use ($newUser) {
    $this->actingAs(superAdmin())
        ->post('/admin/users', $newUser)
        ->assertSessionHasNoErrors()
        ->assertRedirect('/admin/users');

    $user = User::where('email', 'new.editor@umt.test')->firstOrFail();

    expect($user->hasRole('publication_admin'))->toBeTrue()
        ->and($user->is_active)->toBeTrue()
        ->and(Hash::check('Secret-pass-2026', $user->password))->toBeTrue();
});

test('account creation is validated', function () use ($newUser) {
    $existing = publicationAdmin();

    $this->actingAs(superAdmin())
        ->post('/admin/users', [
            ...$newUser,
            'email' => $existing->email,
            'password_confirmation' => 'different',
            'role' => 'owner',
        ])
        ->assertSessionHasErrors(['email', 'password', 'role']);
});

test('super admin can update an account without changing its password', function () {
    $editor = publicationAdmin();
    $hash = $editor->password;

    $this->actingAs(superAdmin())
        ->put("/admin/users/{$editor->id}", [
            'name' => 'Nouveau nom',
            'email' => $editor->email,
            'password' => '',
            'password_confirmation' => '',
            'role' => 'publication_admin',
            'is_active' => false,
            'locale' => 'fr',
        ])
        ->assertSessionHasNoErrors();

    $editor->refresh();

    expect($editor->name)->toBe('Nouveau nom')
        ->and($editor->is_active)->toBeFalse()
        ->and($editor->locale)->toBe('fr')
        ->and($editor->password)->toBe($hash);
});

test('an admin cannot demote or deactivate their own account', function () {
    $admin = superAdmin();

    $this->actingAs($admin)
        ->put("/admin/users/{$admin->id}", [
            'name' => $admin->name,
            'email' => $admin->email,
            'role' => 'publication_admin',
            'is_active' => true,
            'locale' => 'ar',
        ])
        ->assertSessionHasErrors('role');

    expect($admin->fresh()->isSuperAdmin())->toBeTrue();
});

test('an admin cannot delete their own account', function () {
    $admin = superAdmin();

    $this->actingAs($admin)
        ->delete("/admin/users/{$admin->id}")
        ->assertSessionHas('error');

    expect($admin->fresh()->trashed())->toBeFalse();
});

test('a super admin can demote another super admin', function () {
    $admin = superAdmin();
    $other = superAdmin();

    $this->actingAs($admin)
        ->put("/admin/users/{$other->id}", [
            'name' => $other->name,
            'email' => $other->email,
            'role' => 'publication_admin',
            'is_active' => true,
            'locale' => 'ar',
        ])
        ->assertSessionHasNoErrors();

    expect($other->fresh()->hasRole('publication_admin'))->toBeTrue()
        ->and($other->fresh()->isSuperAdmin())->toBeFalse();
});

test('super admin can soft delete another account', function () {
    $editor = publicationAdmin();

    $this->actingAs(superAdmin())
        ->delete("/admin/users/{$editor->id}")
        ->assertRedirect('/admin/users');

    expect($editor->fresh()->trashed())->toBeTrue();
});
