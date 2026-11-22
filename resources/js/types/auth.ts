export type User = {
    id: number;
    name: string;
    email: string;
    locale: 'ar' | 'fr';
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
};

export type RoleName = 'super_admin' | 'publication_admin';

/** Mirrors app/Enums/Permission.php */
export type PermissionName =
    | 'admin.access'
    | 'dashboard.view'
    | `${'articles' | 'events' | 'communiques' | 'media' | 'partners'}.${'view' | 'create' | 'update' | 'publish' | 'delete' | 'restore' | 'force_delete'}`
    | 'tags.manage'
    | 'taxonomies.manage'
    | 'media_library.manage'
    | 'users.manage'
    | 'roles.manage'
    | 'settings.manage'
    | 'activity_log.view'
    | 'messages.manage'
    | 'subscribers.manage';

export type Auth = {
    user: User | null;
    roles: RoleName[];
    permissions: PermissionName[];
    isSuperAdmin: boolean;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
