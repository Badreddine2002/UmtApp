import { Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDeleteDialog } from '@/components/admin/confirm-delete-dialog';
import { PageHeading } from '@/components/admin/page-heading';
import { Pagination } from '@/components/admin/pagination';
import { SearchBox } from '@/components/admin/search-box';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/hooks/use-locale';
import { useT } from '@/hooks/use-t';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes/admin';
import { create, destroy, edit, index } from '@/routes/admin/users';
import type { AdminUserListItem, Paginated } from '@/types';

type Props = {
    users: Paginated<AdminUserListItem>;
    filters: { search: string };
};

const initials = (name: string) =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();

export default function UsersIndex({ users, filters }: Props) {
    const { t } = useT();
    const { regional } = useLocale();
    const [toDelete, setToDelete] = useState<AdminUserListItem | null>(null);
    const title = t('admin.modules.users');

    return (
        <AdminLayout
            breadcrumbs={[
                { title: t('admin.dashboard'), href: dashboard() },
                { title, href: index() },
            ]}
        >
            <Head title={title} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeading
                    icon={Users}
                    title={title}
                    description={`${t('admin.users.description')} · ${users.total}`}
                    actions={
                        <Button asChild>
                            <Link href={create()}>
                                <Plus aria-hidden="true" />
                                {t('admin.users.add')}
                            </Link>
                        </Button>
                    }
                />

                <SearchBox url={index.url()} value={filters.search} />

                {users.data.length === 0 ? (
                    <p className="rounded-lg border border-dashed px-6 py-12 text-center text-muted-foreground">
                        {filters.search
                            ? t('admin.list.noResults')
                            : t('admin.users.empty')}
                    </p>
                ) : (
                    <div className="overflow-hidden rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/60 text-muted-foreground max-md:sr-only">
                                <tr>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.users.name')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.users.role')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.users.status')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.users.lastLogin')}
                                    </th>
                                    <th className="px-4 py-3 text-end font-medium">
                                        {t('admin.list.actions')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {users.data.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="align-middle max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-3 max-md:gap-y-2 max-md:p-4"
                                    >
                                        <td className="px-4 py-3 max-md:w-full max-md:p-0">
                                            <div className="flex items-center gap-3">
                                                <span
                                                    aria-hidden="true"
                                                    className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft font-latin text-xs font-bold text-umt"
                                                >
                                                    {initials(user.name)}
                                                </span>
                                                <div className="min-w-0">
                                                    <Link
                                                        href={edit(user.id)}
                                                        className="font-semibold text-headline hover:underline"
                                                    >
                                                        {user.name}
                                                    </Link>
                                                    {user.is_current && (
                                                        <span className="ms-2 text-xs text-muted-foreground">
                                                            (
                                                            {t(
                                                                'admin.users.you',
                                                            )}
                                                            )
                                                        </span>
                                                    )}
                                                    <p
                                                        dir="ltr"
                                                        className="truncate text-start text-xs text-muted-foreground"
                                                    >
                                                        {user.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 max-md:p-0">
                                            {user.role && (
                                                <Badge
                                                    className={cn(
                                                        user.role ===
                                                            'super_admin'
                                                            ? 'bg-umt text-white'
                                                            : 'border-brand/40 bg-brand-soft text-umt',
                                                    )}
                                                    variant={
                                                        user.role ===
                                                        'super_admin'
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                >
                                                    {t(
                                                        `admin.roles.${user.role}`,
                                                    )}
                                                </Badge>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 max-md:p-0">
                                            <Badge
                                                variant="outline"
                                                className={
                                                    user.is_active
                                                        ? 'border-green-200 bg-green-100 text-green-800'
                                                        : 'border-neutral-200 bg-neutral-100 text-neutral-600'
                                                }
                                            >
                                                {user.is_active
                                                    ? t('admin.users.active')
                                                    : t('admin.users.inactive')}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground max-md:w-full max-md:p-0">
                                            {user.last_login_at
                                                ? formatDateTime(
                                                      user.last_login_at,
                                                      regional,
                                                  )
                                                : t('admin.users.never')}
                                        </td>
                                        <td className="px-4 py-3 max-md:ms-auto max-md:p-0">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    asChild
                                                >
                                                    <Link href={edit(user.id)}>
                                                        <Pencil aria-hidden="true" />
                                                        <span className="sr-only">
                                                            {t(
                                                                'admin.list.edit',
                                                            )}
                                                        </span>
                                                    </Link>
                                                </Button>
                                                {!user.is_current && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={() =>
                                                            setToDelete(user)
                                                        }
                                                    >
                                                        <Trash2 aria-hidden="true" />
                                                        <span className="sr-only">
                                                            {t(
                                                                'admin.list.delete',
                                                            )}
                                                        </span>
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Pagination page={users} />
            </div>

            <ConfirmDeleteDialog
                url={toDelete ? destroy.url(toDelete.id) : null}
                title={t('admin.users.deleteTitle')}
                description={
                    <>
                        {toDelete?.name}
                        <br />
                        {t('admin.users.deleteDescription')}
                    </>
                }
                onClose={() => setToDelete(null)}
            />
        </AdminLayout>
    );
}
