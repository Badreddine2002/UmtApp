import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Mail, MailOpen, Phone, Reply, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDeleteDialog } from '@/components/admin/confirm-delete-dialog';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/hooks/use-locale';
import { useT } from '@/hooks/use-t';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime } from '@/lib/dates';
import { dashboard } from '@/routes/admin';
import { destroy, index, show } from '@/routes/admin/messages';
import type { ContactMessageDetail } from '@/types';

type Props = {
    message: ContactMessageDetail;
};

export default function MessageShow({ message }: Props) {
    const { t } = useT();
    const { regional } = useLocale();
    const [confirming, setConfirming] = useState(false);
    const replyHref = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;

    return (
        <AdminLayout
            breadcrumbs={[
                { title: t('admin.dashboard'), href: dashboard() },
                { title: t('admin.modules.messages'), href: index() },
                { title: message.subject, href: show(message.id) },
            ]}
        >
            <Head title={message.subject} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <Link
                    href={index()}
                    className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-headline"
                >
                    <ArrowRight
                        className="size-4 ltr:rotate-180"
                        aria-hidden="true"
                    />
                    {t('admin.messages.back')}
                </Link>

                <article className="max-w-3xl overflow-hidden rounded-lg border">
                    <header className="flex flex-wrap items-start justify-between gap-4 border-b bg-muted/40 p-5">
                        <div className="flex items-start gap-3">
                            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-brand-soft text-umt">
                                <MailOpen
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <h1 className="text-xl font-bold text-headline">
                                    {message.subject}
                                </h1>
                                {message.created_at && (
                                    <time
                                        dateTime={message.created_at}
                                        className="text-sm text-muted-foreground"
                                    >
                                        {formatDateTime(
                                            message.created_at,
                                            regional,
                                        )}
                                    </time>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button asChild>
                                <a href={replyHref}>
                                    <Reply aria-hidden="true" />
                                    {t('admin.messages.reply')}
                                </a>
                            </Button>
                            <Button
                                variant="outline"
                                className="text-destructive hover:text-destructive"
                                onClick={() => setConfirming(true)}
                            >
                                <Trash2 aria-hidden="true" />
                                {t('admin.list.delete')}
                            </Button>
                        </div>
                    </header>

                    <dl className="grid gap-x-6 gap-y-3 border-b p-5 text-sm sm:grid-cols-[auto_1fr]">
                        <dt className="text-muted-foreground">
                            {t('admin.messages.from')}
                        </dt>
                        <dd className="font-semibold text-headline">
                            {message.name}
                        </dd>
                        <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <Mail className="size-4" aria-hidden="true" />
                            {t('admin.users.email')}
                        </dt>
                        <dd>
                            <a
                                href={`mailto:${message.email}`}
                                dir="ltr"
                                className="text-umt hover:underline"
                            >
                                {message.email}
                            </a>
                        </dd>
                        {message.phone && (
                            <>
                                <dt className="flex items-center gap-1.5 text-muted-foreground">
                                    <Phone
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    {t('admin.messages.phone')}
                                </dt>
                                <dd>
                                    <a
                                        href={`tel:${message.phone.replace(/\s+/g, '')}`}
                                        dir="ltr"
                                        className="text-umt hover:underline"
                                    >
                                        {message.phone}
                                    </a>
                                </dd>
                            </>
                        )}
                        <dt className="text-muted-foreground">
                            {t('admin.messages.language')}
                        </dt>
                        <dd>
                            {message.locale === 'fr' ? 'Français' : 'العربية'}
                        </dd>
                    </dl>

                    <div
                        dir="auto"
                        className="p-5 leading-relaxed whitespace-pre-line text-body"
                    >
                        {message.message}
                    </div>
                </article>
            </div>

            <ConfirmDeleteDialog
                url={confirming ? destroy.url(message.id) : null}
                title={t('admin.messages.deleteTitle')}
                description={t('admin.messages.deleteDescription')}
                onClose={() => setConfirming(false)}
            />
        </AdminLayout>
    );
}
