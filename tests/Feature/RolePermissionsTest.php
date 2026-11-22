<?php

use App\Enums\Permission;
use App\Enums\RoleName;
use App\Models\User;
use Database\Seeders\AdminUsersSeeder;
use Spatie\Permission\Models\Role;

test('both roles exist with the expected permissions', function () {
    $super = Role::findByName(RoleName::SuperAdmin->value);
    $publication = Role::findByName(RoleName::PublicationAdmin->value);

    expect($super->permissions->pluck('name')->sort()->values()->all())
        ->toBe(collect(Permission::values())->sort()->values()->all());

    expect($publication->permissions->pluck('name')->all())
        ->toContain('articles.create', 'articles.publish', 'articles.delete', 'events.update', 'communiques.publish', 'media.create', 'partners.update', 'tags.manage')
        ->not->toContain('users.manage', 'roles.manage', 'settings.manage', 'activity_log.view', 'articles.force_delete', 'events.force_delete', 'taxonomies.manage');
});

test('publication admins cannot permanently delete any content type', function () {
    $user = publicationAdmin();

    foreach (['articles', 'events', 'communiques', 'media', 'partners'] as $resource) {
        expect($user->can("{$resource}.force_delete"))->toBeFalse()
            ->and($user->can("{$resource}.publish"))->toBeTrue();
    }
});

test('publication admins cannot manage users, roles, settings or the activity log', function () {
    $user = publicationAdmin();

    foreach (['users.manage', 'roles.manage', 'settings.manage', 'activity_log.view'] as $permission) {
        expect($user->can($permission))->toBeFalse();
    }
});

test('super admin is allowed everything, even abilities not defined yet', function () {
    $user = superAdmin();

    expect($user->can('users.manage'))->toBeTrue()
        ->and($user->can('articles.force_delete'))->toBeTrue()
        ->and($user->can('some.future.ability'))->toBeTrue();
});

test('the admin seeder creates 1 super admin and 2 publication admins', function () {
    $this->seed(AdminUsersSeeder::class);

    expect(User::role(RoleName::SuperAdmin->value)->count())->toBe(1)
        ->and(User::role(RoleName::PublicationAdmin->value)->count())->toBe(2);
});

test('the admin seeder is idempotent', function () {
    $this->seed(AdminUsersSeeder::class);
    $this->seed(AdminUsersSeeder::class);

    expect(User::count())->toBe(3);
});

test('shared props expose permissions only to signed-in admins', function () {
    $this->get('/ar')->assertInertia(fn ($page) => $page
        ->where('auth.user', null)
        ->where('auth.permissions', []));
});
