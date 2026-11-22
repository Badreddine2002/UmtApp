import { Head, usePage } from '@inertiajs/react';
import { Check, Info, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLocale } from '@/hooks/use-locale';
import { usePermissions } from '@/hooks/use-permissions';
import { useT } from '@/hooks/use-t';
import type { TranslationKey } from '@/i18n';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime } from '@/lib/dates';
import { dashboard } from '@/routes/admin';
import type { PermissionName } from '@/types';

type Props = {
    lastLoginAt: string | null;
};

const capabilities: { label: TranslationKey; permission: PermissionName }[] = [
    {
        label: 'admin.capabilities.publications',
        permission: 'articles.publish',
    },
    { label: 'admin.capabilities.trash', permission: 'articles.delete' },
    {
        label: 'admin.capabilities.forceDelete',
        permission: 'articles.force_delete',
    },
    { label: 'admin.capabilities.users', permission: 'users.manage' },
    { label: 'admin.capabilities.settings', permission: 'settings.manage' },
    {
        label: 'admin.capabilities.activityLog',
        permission: 'activity_log.view',
    },
    { label: 'admin.capabilities.inbox', permission: 'messages.manage' },
];

export default function Dashboard({ lastLoginAt }: Props) {
    const { auth } = usePage().props;
    const { t } = useT();
    const { regional } = useLocale();
    const { can, roles } = usePermissions();

    return (
        <AdminLayout
            breadcrumbs={[{ title: t('admin.dashboard'), href: dashboard() }]}
        >
            <Head title={t('admin.dashboard')} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold text-headline">
                        {t('admin.welcome', { name: auth.user?.name ?? '' })}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t('admin.lastLogin')}:{' '}
                        {lastLoginAt
                            ? formatDateTime(lastLoginAt, regional)
                            : t('admin.neverLoggedIn')}
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle className="text-base">
                                {t('admin.yourRole')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-2">
                            {roles.map((role) => (
                                <Badge
                                    key={role}
                                    className="bg-brand-ink text-white"
                                >
                                    {t(`admin.roles.${role}`)}
                                </Badge>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="text-base">
                                {t('admin.youCan')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2.5">
                                {capabilities.map((item) => {
                                    const allowed = can(item.permission);

                                    return (
                                        <li
                                            key={item.label}
                                            className="flex items-start gap-2.5 text-sm"
                                        >
                                            {allowed ? (
                                                <Check
                                                    className="mt-0.5 size-4 shrink-0 text-green-700"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <X
                                                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            <span
                                                className={
                                                    allowed
                                                        ? 'text-foreground'
                                                        : 'text-muted-foreground line-through'
                                                }
                                            >
                                                {t(item.label)}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </CardContent>
                    </Card>
                </div>

                <p className="flex items-start gap-2 rounded-md border border-brand/30 bg-brand-soft p-4 text-sm text-navy">
                    <Info
                        className="mt-0.5 size-4 shrink-0"
                        aria-hidden="true"
                    />
                    {t('admin.phaseNotice')}
                </p>
            </div>
        </AdminLayout>
    );
}
