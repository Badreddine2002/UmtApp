import { Head, Link, router } from '@inertiajs/react';
import {
    ExternalLink,
    FileText,
    ImageOff,
    Pencil,
    Plus,
    Trash2,
    Video,
} from 'lucide-react';
import { useState } from 'react';
import { SectionIcon } from '@/components/admin/section-icon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useLocale } from '@/hooks/use-locale';
import { usePermissions } from '@/hooks/use-permissions';
import { useT } from '@/hooks/use-t';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes/admin';
import { create, destroy, edit, index } from '@/routes/admin/sections/articles';
import type {
    AdminSection,
    ArticleListItem,
    ContentStatus,
    Paginated,
} from '@/types';

type Props = {
    section: AdminSection;
    articles: Paginated<ArticleListItem>;
};

const statusStyles: Record<ContentStatus, string> = {
    published: 'bg-green-100 text-green-800 border-green-200',
    draft: 'bg-amber-50 text-amber-800 border-amber-200',
    archived: 'bg-neutral-100 text-neutral-700 border-neutral-200',
};

export default function SectionArticlesIndex({ section, articles }: Props) {
    const { t, locale } = useT();
    const { regional } = useLocale();
    const { can } = usePermissions();
    const [toDelete, setToDelete] = useState<ArticleListItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    const sectionName =
        locale === 'fr' && section.name_fr ? section.name_fr : section.name_ar;

    const confirmDelete = () => {
        if (!toDelete) {
            return;
        }

        router.delete(
            destroy.url({ section: section.key, article: toDelete.id }),
            {
                preserveScroll: true,
                onStart: () => setDeleting(true),
                onFinish: () => {
                    setDeleting(false);
                    setToDelete(null);
                },
            },
        );
    };

    return (
        <AdminLayout
            breadcrumbs={[
                { title: t('admin.dashboard'), href: dashboard() },
                { title: sectionName, href: index(section.key) },
            ]}
        >
            <Head title={sectionName} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className="grid size-11 place-items-center rounded-md bg-brand-soft text-umt">
                            <SectionIcon
                                sectionKey={section.key}
                                className="size-5"
                                aria-hidden="true"
                            />
                        </span>
                        <div>
                            <h1 className="text-2xl font-bold text-headline">
                                {sectionName}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {t('admin.posts.listDescription', {
                                    section: sectionName,
                                })}
                                {articles.total > 0 && ` · ${articles.total}`}
                            </p>
                        </div>
                    </div>

                    {can('articles.create') && (
                        <Button asChild>
                            <Link href={create(section.key)}>
                                <Plus aria-hidden="true" />
                                {t('admin.posts.add')}
                            </Link>
                        </Button>
                    )}
                </div>

                {articles.data.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-16 text-center">
                        <SectionIcon
                            sectionKey={section.key}
                            className="size-10 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <p className="font-semibold text-headline">
                            {t('admin.posts.empty')}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {t('admin.posts.emptyHint')}
                        </p>
                        {can('articles.create') && (
                            <Button asChild className="mt-2">
                                <Link href={create(section.key)}>
                                    <Plus aria-hidden="true" />
                                    {t('admin.posts.add')}
                                </Link>
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/60 text-muted-foreground max-md:sr-only">
                                <tr className="text-start">
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.posts.columns.title')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.posts.columns.languages')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.posts.columns.attachments')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.posts.columns.status')}
                                    </th>
                                    <th className="px-4 py-3 text-start font-medium">
                                        {t('admin.posts.columns.date')}
                                    </th>
                                    <th className="px-4 py-3 text-end font-medium">
                                        {t('admin.posts.columns.actions')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {articles.data.map((article) => {
                                    const date =
                                        article.published_at ??
                                        article.updated_at;

                                    return (
                                        <tr
                                            key={article.id}
                                            className="align-middle max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-3 max-md:gap-y-2 max-md:p-4"
                                        >
                                            <td className="px-4 py-3 max-md:w-full max-md:p-0">
                                                <div className="flex items-center gap-3">
                                                    {article.thumbnail ? (
                                                        <img
                                                            src={
                                                                article.thumbnail
                                                            }
                                                            alt=""
                                                            loading="lazy"
                                                            className="aspect-video w-24 shrink-0 bg-skeleton object-cover"
                                                        />
                                                    ) : (
                                                        <span
                                                            className="grid aspect-video w-24 shrink-0 place-items-center bg-muted text-muted-foreground"
                                                            title={t(
                                                                'admin.posts.noImage',
                                                            )}
                                                        >
                                                            <ImageOff
                                                                className="size-4"
                                                                aria-hidden="true"
                                                            />
                                                        </span>
                                                    )}
                                                    <div className="min-w-0">
                                                        <Link
                                                            href={edit({
                                                                section:
                                                                    section.key,
                                                                article:
                                                                    article.id,
                                                            })}
                                                            className="line-clamp-2 font-semibold text-headline hover:underline"
                                                        >
                                                            {article.title}
                                                        </Link>
                                                        {article.subtitle && (
                                                            <p className="line-clamp-1 text-xs text-muted-foreground">
                                                                {
                                                                    article.subtitle
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 max-md:p-0">
                                                <div className="flex gap-1">
                                                    {(
                                                        ['ar', 'fr'] as const
                                                    ).map((code) => (
                                                        <span
                                                            key={code}
                                                            className={cn(
                                                                'rounded border px-1.5 py-0.5 font-latin text-[11px] font-semibold uppercase',
                                                                article.locales.includes(
                                                                    code,
                                                                )
                                                                    ? 'border-brand/40 bg-brand-soft text-umt'
                                                                    : 'border-dashed text-muted-foreground/60 line-through',
                                                            )}
                                                        >
                                                            {code}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 max-md:p-0">
                                                <div className="flex gap-2 text-muted-foreground">
                                                    {article.has_document && (
                                                        <FileText
                                                            className="size-4"
                                                            aria-label={t(
                                                                'admin.posts.hasDocument',
                                                            )}
                                                        />
                                                    )}
                                                    {article.has_video && (
                                                        <Video
                                                            className="size-4"
                                                            aria-label={t(
                                                                'admin.posts.hasVideo',
                                                            )}
                                                        />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 max-md:p-0">
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        statusStyles[
                                                            article.status
                                                        ]
                                                    }
                                                >
                                                    {t(
                                                        `admin.posts.status.${article.status}`,
                                                    )}
                                                </Badge>
                                                <div className="mt-1 flex flex-wrap gap-1">
                                                    {article.is_featured && (
                                                        <Badge className="bg-umt text-white">
                                                            {t(
                                                                'admin.posts.featured',
                                                            )}
                                                        </Badge>
                                                    )}
                                                    {article.is_breaking && (
                                                        <Badge className="bg-brand-ink text-white">
                                                            {t(
                                                                'admin.posts.breaking',
                                                            )}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-muted-foreground max-md:p-0">
                                                {date &&
                                                    formatDate(date, regional, {
                                                        dateStyle: 'medium',
                                                    })}
                                            </td>
                                            <td className="px-4 py-3 max-md:ms-auto max-md:p-0">
                                                <div className="flex justify-end gap-1">
                                                    {article.public_url && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            asChild
                                                        >
                                                            <a
                                                                href={
                                                                    article.public_url
                                                                }
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                            >
                                                                <ExternalLink aria-hidden="true" />
                                                                <span className="sr-only">
                                                                    {t(
                                                                        'admin.posts.viewOnSite',
                                                                    )}
                                                                </span>
                                                            </a>
                                                        </Button>
                                                    )}
                                                    {can('articles.update') && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            asChild
                                                        >
                                                            <Link
                                                                href={edit({
                                                                    section:
                                                                        section.key,
                                                                    article:
                                                                        article.id,
                                                                })}
                                                            >
                                                                <Pencil aria-hidden="true" />
                                                                <span className="sr-only">
                                                                    {t(
                                                                        'admin.posts.edit',
                                                                    )}
                                                                </span>
                                                            </Link>
                                                        </Button>
                                                    )}
                                                    {can('articles.delete') && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-destructive hover:text-destructive"
                                                            onClick={() =>
                                                                setToDelete(
                                                                    article,
                                                                )
                                                            }
                                                        >
                                                            <Trash2 aria-hidden="true" />
                                                            <span className="sr-only">
                                                                {t(
                                                                    'admin.posts.delete',
                                                                )}
                                                            </span>
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {articles.last_page > 1 && (
                    <nav className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            {articles.from}–{articles.to} / {articles.total}
                        </span>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!articles.prev_page_url}
                                asChild={Boolean(articles.prev_page_url)}
                            >
                                {articles.prev_page_url ? (
                                    <Link href={articles.prev_page_url}>
                                        {t('admin.posts.previous')}
                                    </Link>
                                ) : (
                                    <span>{t('admin.posts.previous')}</span>
                                )}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!articles.next_page_url}
                                asChild={Boolean(articles.next_page_url)}
                            >
                                {articles.next_page_url ? (
                                    <Link href={articles.next_page_url}>
                                        {t('admin.posts.next')}
                                    </Link>
                                ) : (
                                    <span>{t('admin.posts.next')}</span>
                                )}
                            </Button>
                        </div>
                    </nav>
                )}
            </div>

            <Dialog
                open={toDelete !== null}
                onOpenChange={(open) => !open && setToDelete(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {t('admin.posts.deleteTitle')}
                        </DialogTitle>
                        <DialogDescription>
                            {toDelete?.title}
                            <br />
                            {t('admin.posts.deleteDescription')}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="outline">
                                {t('common.cancel')}
                            </Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={deleting}
                        >
                            <Trash2 aria-hidden="true" />
                            {t('admin.posts.delete')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
