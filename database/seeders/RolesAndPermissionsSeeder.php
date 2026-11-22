<?php

namespace Database\Seeders;

use App\Enums\Permission as PermissionName;
use App\Enums\RoleName;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/**
 * Idempotent: safe to run again after adding permissions to the enum.
 */
class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (PermissionName::values() as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        Role::findOrCreate(RoleName::SuperAdmin->value, 'web')
            ->syncPermissions(PermissionName::values());

        Role::findOrCreate(RoleName::PublicationAdmin->value, 'web')
            ->syncPermissions(PermissionName::forPublicationAdmin());

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
