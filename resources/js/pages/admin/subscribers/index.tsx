import { Head } from '@inertiajs/react';
import { Download, MailPlus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDeleteDialog } from '@/components/admin/confirm-delete-dialog';
import { PageHeading } from '@/components/admin/page-heading';
import { Pagination } from '@/components/admin/pagination';
import { SearchBox } from '@/components/admin/search-box';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/hooks/use-locale';
import { useT } from '@/hooks/use-t';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime } from '@/lib/dates';
import { dashboard } from '@/routes/admin';
import { destroy, exportMethod, index } from '@/routes/admin/subscribers';
import type { Paginated, SubscriberItem } from '@/types';

type Props = {
    subscribers: Paginated<SubscriberItem>;
    filters: { search: string };
};

export default function SubscribersIndex({ subscribers, filters }: Props) {
    const { t } = useT();
    const { regional } = useLocale();
    const [toDelete, setToDelete] = useState<SubscriberItem | null>(null);
    const title = t('admin.modules.subscribers');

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
                    icon={MailPlus}
                    title={title}
                    description={`${t('admin.subscribers.description')} · ${t('admin.subscribers.total', { count: subscribers.total })}`}
                    actions={
                        subscribers.total > 0 && (
                            <Button variant="outline" asChild>
                                {/* Plain link: file download, not an Inertia visit. */}
                                <a href={exportMethod.url()}>
                                    <Download aria-hidden="true" />
                                    {t('admin.subscribers.export')}
                                </a>
                            </Button>
                        )
                    }
                />

                <SearchBox url={index.url()} value={filters.search} />

                {subscribers.data.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-6 py-16 text-center">
                        <MailPlus
                            className="size-10 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <p className="font-semibold text-headline">
                            {filters.search
                                ? t('admin.list.noResults')
                                : t('admin.subscribers.empty')}
                        </p>
                        {!filters.search && (
                            <p className="text-sm text-muted-foreground">
                                {t('admin.subscribers.emptyHint')}
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/60 text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.subscribers.email')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium max-sm:hidden">
                                        {t('admin.subscribers.language')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium max-md:hidden">
                                        {t('admin.subscribers.subscribedAt')}
                                    </th>
                                    <th className="px-4 py-3 text-end font-medium">
                                        <span className="sr-only">
                                            {t('admin.list.actions')}
                                        </span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {subscribers.data.map((subscriber) => (
                                    <tr key={subscriber.id}>
                                        <td
                                            dir="ltr"
                                            className="px-4 py-2.5 text-start font-medium break-all text-headline"
                                        >
                                            {subscriber.email}
                                        </td>
                                        <td className="px-4 py-2.5 font-latin text-xs font-semibold uppercase max-sm:hidden">
                                            {subscriber.locale}
                                        </td>
                                        <td className="px-4 py-2.5 text-muted-foreground max-md:hidden">
                                            {subscriber.created_at &&
                                                formatDateTime(
                                                    subscriber.created_at,
                                                    regional,
                                                )}
                                        </td>
                                        <td className="px-4 py-2.5 text-end">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() =>
                                                    setToDelete(subscriber)
                                                }
                                            >
                                                <Trash2 aria-hidden="true" />
                                                <span className="sr-only">
                                                    {t('admin.list.delete')}
                                                </span>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Pagination page={subscribers} />
            </div>

            <ConfirmDeleteDialog
                url={toDelete ? destroy.url(toDelete.id) : null}
                title={t('admin.subscribers.deleteTitle')}
                description={
                    <>
                        <span dir="ltr">{toDelete?.email}</span>
                        <br />
                        {t('admin.subscribers.deleteDescription')}
                    </>
                }
                onClose={() => setToDelete(null)}
            />
        </AdminLayout>
    );
}
