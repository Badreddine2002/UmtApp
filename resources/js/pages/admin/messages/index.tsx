import { Head, Link } from '@inertiajs/react';
import { Inbox, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDeleteDialog } from '@/components/admin/confirm-delete-dialog';
import { PageHeading } from '@/components/admin/page-heading';
import { Pagination } from '@/components/admin/pagination';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/hooks/use-locale';
import { useT } from '@/hooks/use-t';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes/admin';
import { destroy, index, show } from '@/routes/admin/messages';
import type { ContactMessageListItem, Paginated } from '@/types';

type Props = {
    messages: Paginated<ContactMessageListItem>;
    filters: { filter: 'all' | 'unread' };
    unreadCount: number;
};

export default function MessagesIndex({
    messages,
    filters,
    unreadCount,
}: Props) {
    const { t } = useT();
    const { regional } = useLocale();
    const [toDelete, setToDelete] = useState<ContactMessageListItem | null>(
        null,
    );
    const title = t('admin.modules.messages');

    const tabs = [
        { key: 'all', label: t('admin.list.all'), href: index() },
        {
            key: 'unread',
            label: `${t('admin.messages.unread')} (${unreadCount})`,
            href: index({ query: { filter: 'unread' } }),
        },
    ] as const;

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
                    icon={Inbox}
                    title={title}
                    description={t('admin.messages.description')}
                />

                <div className="flex gap-1 border-b">
                    {tabs.map((tab) => (
                        <Link
                            key={tab.key}
                            href={tab.href}
                            aria-current={
                                filters.filter === tab.key ? 'page' : undefined
                            }
                            className="-mb-px border-b-2 border-transparent px-4 py-2 text-sm font-medium text-muted-foreground hover:text-headline aria-[current=page]:border-umt aria-[current=page]:text-umt"
                        >
                            {tab.label}
                        </Link>
                    ))}
                </div>

                {messages.data.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-6 py-16 text-center">
                        <Inbox
                            className="size-10 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <p className="font-semibold text-headline">
                            {t('admin.messages.empty')}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {t('admin.messages.emptyHint')}
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y overflow-hidden rounded-lg border">
                        {messages.data.map((message) => (
                            <li
                                key={message.id}
                                className={cn(
                                    'group relative flex items-start gap-4 px-4 py-3.5 hover:bg-muted/40',
                                    !message.is_read && 'bg-brand-soft/40',
                                )}
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'mt-2 size-2 shrink-0 rounded-full',
                                        message.is_read
                                            ? 'bg-transparent'
                                            : 'bg-umt',
                                    )}
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                                        <p
                                            className={cn(
                                                'text-headline',
                                                message.is_read
                                                    ? 'font-medium'
                                                    : 'font-bold',
                                            )}
                                        >
                                            {message.name}
                                            {!message.is_read && (
                                                <span className="sr-only">
                                                    {' '}
                                                    (
                                                    {t('admin.messages.unread')}
                                                    )
                                                </span>
                                            )}
                                        </p>
                                        {message.created_at && (
                                            <time
                                                dateTime={message.created_at}
                                                className="text-xs text-muted-foreground"
                                            >
                                                {formatDateTime(
                                                    message.created_at,
                                                    regional,
                                                )}
                                            </time>
                                        )}
                                    </div>
                                    <Link
                                        href={show(message.id)}
                                        className="font-semibold text-headline group-hover:underline after:absolute after:inset-0"
                                    >
                                        {message.subject}
                                    </Link>
                                    <p className="line-clamp-1 text-sm text-muted-foreground">
                                        {message.excerpt}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="relative z-10 text-destructive hover:text-destructive"
                                    onClick={() => setToDelete(message)}
                                >
                                    <Trash2 aria-hidden="true" />
                                    <span className="sr-only">
                                        {t('admin.list.delete')}
                                    </span>
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}

                <Pagination page={messages} />
            </div>

            <ConfirmDeleteDialog
                url={toDelete ? destroy.url(toDelete.id) : null}
                title={t('admin.messages.deleteTitle')}
                description={
                    <>
                        {toDelete?.subject}
                        <br />
                        {t('admin.messages.deleteDescription')}
                    </>
                }
                onClose={() => setToDelete(null)}
            />
        </AdminLayout>
    );
}
