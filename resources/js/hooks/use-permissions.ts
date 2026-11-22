import { usePage } from '@inertiajs/react';
import type { PermissionName } from '@/types';

/**
 * UI-level permission checks. These only hide/show elements: every action is
 * also authorized on the server (policies + route middleware).
 */
export function usePermissions() {
    const { auth } = usePage().props;

    const can = (permission: PermissionName): boolean =>
        auth.isSuperAdmin || auth.permissions.includes(permission);

    return {
        can,
        roles: auth.roles,
        isSuperAdmin: auth.isSuperAdmin,
    };
}
