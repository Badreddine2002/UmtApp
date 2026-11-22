import { Head, Link } from '@inertiajs/react';
import { History } from 'lucide-react';
import { PageHeading } from '@/components/admin/page-heading';
import { Pagination } from '@/components/admin/pagination';
import { Badge } from '@/components/ui/badge';
import { useLocale } from '@/hooks/use-locale';
import { useT } from '@/hooks/use-t';
import type { TranslationKey } from '@/i18n';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime } from '@/lib/dates';
import { dashboard } from '@/routes/admin';
import { index } from '@/routes/admin/activity-log';
import type { ActivityItem, Paginated } from '@/types';

type Props = {
    activities: Paginated<ActivityItem>;
    logNames: string[];
    filters: { log: string | null };
};

const KNOWN_EVENTS = ['created', 'updated', 'deleted', 'restored'];
const KNOWN_LOGS = ['default', 'users', 'articles', 'settings', 'auth'];

const eventStyles: Record<string, string> = {
    created: 'border-green-200 bg-green-100 text-green-800',
    updated: 'border-blue-200 bg-blue-50 text-blue-800',
    deleted: 'border-red-200 bg-red-50 text-red-700',
    restored: 'border-amber-200 bg-amber-50 text-amber-800',
};

export default function ActivityLogIndex({
    activities,
    logNames,
    filters,
}: Props) {
    const { t } = useT();
    const { regional } = useLocale();
    const title = t('admin.modules.activityLog');

    const logLabel = (log: string) =>
        KNOWN_LOGS.includes(log)
            ? t(`admin.activity.logs.${log}` as TranslationKey)
            : log;

    const describe = (activity: ActivityItem) =>
        activity.event && KNOWN_EVENTS.includes(activity.event)
            ? t(`admin.activity.events.${activity.event}` as TranslationKey)
            : activity.description;

    const filterLinks = [
        { key: null, label: t('admin.list.all') },
        ...logNames.map((log) => ({ key: log, label: logLabel(log) })),
    ];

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
                    icon={History}
                    title={title}
                    description={`${t('admin.activity.description')} · ${activities.total}`}
                />

                {logNames.length > 0 && (
                    <nav
                        aria-label={t('admin.activity.filter')}
                        className="flex flex-wrap gap-2"
                    >
                        {filterLinks.map((link) => (
                            <Link
                                key={link.key ?? 'all'}
                                href={
                                    link.key
                                        ? index({ query: { log: link.key } })
                                        : index()
                                }
                                aria-current={
                                    filters.log === link.key
                                        ? 'page'
                                        : undefined
                                }
                                className="rounded-full border px-3 py-1 text-sm text-muted-foreground transition-colors hover:bg-muted aria-[current=page]:border-umt aria-[current=page]:bg-umt aria-[current=page]:text-white"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                )}

                {activities.data.length === 0 ? (
                    <p className="rounded-lg border border-dashed px-6 py-12 text-center text-muted-foreground">
                        {t('admin.activity.empty')}
                    </p>
                ) : (
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full min-w-[640px] text-sm">
                            <thead className="bg-muted/60 text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.list.date')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.activity.who')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.activity.what')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.activity.subject')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.activity.changes')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {activities.data.map((activity) => (
                                    <tr key={activity.id} className="align-top">
                                        <td className="px-4 py-2.5 whitespace-nowrap text-muted-foreground">
                                            {activity.created_at &&
                                                formatDateTime(
                                                    activity.created_at,
                                                    regional,
                                                )}
                                        </td>
                                        <td className="px-4 py-2.5 font-medium text-headline">
                                            {activity.causer ??
                                                t('admin.activity.system')}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        eventStyles[
                                                            activity.event ?? ''
                                                        ] ??
                                                        'border-neutral-200 bg-neutral-100 text-neutral-700'
                                                    }
                                                >
                                                    {describe(activity)}
                                                </Badge>
                                                {activity.log_name && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {logLabel(
                                                            activity.log_name,
                                                        )}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5 font-latin text-xs text-muted-foreground">
                                            {activity.subject_type
                                                ? `${activity.subject_type} #${activity.subject_id}`
                                                : '—'}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <div className="flex flex-wrap gap-1">
                                                {activity.changes.map(
                                                    (field) => (
                                                        <code
                                                            key={field}
                                                            className="rounded bg-muted px-1.5 py-0.5 text-[11px]"
                                                        >
                                                            {field}
                                                        </code>
                                                    ),
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Pagination page={activities} />
            </div>
        </AdminLayout>
    );
}
