import { Head, Link, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { FileField } from '@/components/admin/file-field';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useT } from '@/hooks/use-t';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes/admin';
import { index, store, update } from '@/routes/admin/sections/articles';
import type {
    AdminSection,
    ArticleFormData,
    ArticleTranslationFields,
    ContentStatus,
} from '@/types';

type Props = {
    section: AdminSection;
    /** null = create mode */
    article: ArticleFormData | null;
};

type FormShape = {
    ar: ArticleTranslationFields;
    fr: ArticleTranslationFields;
    image: File | null;
    document: File | null;
    remove_image: boolean;
    remove_document: boolean;
    video_url: string;
    status: ContentStatus;
    is_featured: boolean;
    is_breaking: boolean;
};

type Lang = 'ar' | 'fr';

const emptyTranslation: ArticleTranslationFields = {
    title: '',
    subtitle: '',
    body: '',
};

const STATUSES: ContentStatus[] = ['draft', 'published', 'archived'];

export default function SectionArticleForm({ section, article }: Props) {
    const { t, locale } = useT();
    const [activeLang, setActiveLang] = useState<Lang>('ar');

    const form = useForm<FormShape>({
        ar: article?.ar ?? emptyTranslation,
        fr: article?.fr ?? emptyTranslation,
        image: null,
        document: null,
        remove_image: false,
        remove_document: false,
        video_url: article?.video_url ?? '',
        status: article?.status ?? 'draft',
        is_featured: article?.is_featured ?? false,
        is_breaking: article?.is_breaking ?? false,
    });

    const errors = form.errors as Partial<Record<string, string>>;
    const sectionName =
        locale === 'fr' && section.name_fr ? section.name_fr : section.name_ar;
    const pageTitle = t(
        article ? 'admin.posts.editTitle' : 'admin.posts.createTitle',
        { section: sectionName },
    );

    const setTranslation = (
        lang: Lang,
        field: keyof ArticleTranslationFields,
        value: string,
    ) => form.setData(lang, { ...form.data[lang], [field]: value });

    const langHasError = (lang: Lang) =>
        Object.keys(errors).some((key) => key.startsWith(`${lang}.`));

    const submit = (event: FormEvent) => {
        event.preventDefault();

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onError: (formErrors: Record<string, string>) => {
                // Show the language tab that contains the first error.
                if (Object.keys(formErrors).some((k) => k.startsWith('ar.'))) {
                    setActiveLang('ar');
                } else if (
                    Object.keys(formErrors).some((k) => k.startsWith('fr.'))
                ) {
                    setActiveLang('fr');
                }
            },
        };

        if (article) {
            // Files can't be sent with PUT: POST + method spoofing.
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(
                update.url({ section: section.key, article: article.id }),
                options,
            );
        } else {
            form.post(store.url(section.key), options);
        }
    };

    const langs: { code: Lang; label: string }[] = [
        { code: 'ar', label: t('admin.form.arabic') },
        { code: 'fr', label: t('admin.form.frenchOptional') },
    ];

    return (
        <AdminLayout
            breadcrumbs={[
                { title: t('admin.dashboard'), href: dashboard() },
                { title: sectionName, href: index(section.key) },
                { title: pageTitle, href: '#' },
            ]}
        >
            <Head title={pageTitle} />

            <form
                onSubmit={submit}
                className="flex flex-1 flex-col gap-6 p-4 md:p-6"
                noValidate
            >
                <h1 className="text-2xl font-bold text-headline">
                    {pageTitle}
                </h1>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Content (per language) */}
                    <section
                        aria-labelledby="content-heading"
                        className="rounded-lg border lg:col-span-2"
                    >
                        <h2 id="content-heading" className="sr-only">
                            {t('admin.form.content')}
                        </h2>

                        <div
                            role="tablist"
                            aria-label={t('admin.form.content')}
                            className="flex border-b"
                        >
                            {langs.map((lang) => (
                                <button
                                    key={lang.code}
                                    type="button"
                                    role="tab"
                                    id={`tab-${lang.code}`}
                                    aria-selected={activeLang === lang.code}
                                    aria-controls={`panel-${lang.code}`}
                                    onClick={() => setActiveLang(lang.code)}
                                    className={cn(
                                        'relative px-5 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground',
                                        activeLang === lang.code &&
                                            'text-umt after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-umt',
                                    )}
                                >
                                    {lang.label}
                                    {langHasError(lang.code) && (
                                        <span
                                            className="ms-1.5 inline-block size-2 rounded-full bg-destructive align-middle"
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            ))}
                        </div>

                        {langs.map((lang) => (
                            <div
                                key={lang.code}
                                role="tabpanel"
                                id={`panel-${lang.code}`}
                                aria-labelledby={`tab-${lang.code}`}
                                hidden={activeLang !== lang.code}
                                dir={lang.code === 'ar' ? 'rtl' : 'ltr'}
                                lang={lang.code}
                                className="grid gap-5 p-5"
                            >
                                <div className="grid gap-2">
                                    <Label htmlFor={`${lang.code}-title`}>
                                        {t('admin.form.title')}
                                        {lang.code === 'ar' && (
                                            <span className="text-destructive">
                                                {' '}
                                                *
                                            </span>
                                        )}
                                    </Label>
                                    <Input
                                        id={`${lang.code}-title`}
                                        value={form.data[lang.code].title}
                                        onChange={(e) =>
                                            setTranslation(
                                                lang.code,
                                                'title',
                                                e.target.value,
                                            )
                                        }
                                        maxLength={255}
                                        required={lang.code === 'ar'}
                                        aria-invalid={Boolean(
                                            errors[`${lang.code}.title`],
                                        )}
                                        className="text-base font-semibold"
                                    />
                                    <InputError
                                        message={errors[`${lang.code}.title`]}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor={`${lang.code}-subtitle`}>
                                        {t('admin.form.subtitle')}
                                    </Label>
                                    <Input
                                        id={`${lang.code}-subtitle`}
                                        value={form.data[lang.code].subtitle}
                                        onChange={(e) =>
                                            setTranslation(
                                                lang.code,
                                                'subtitle',
                                                e.target.value,
                                            )
                                        }
                                        maxLength={500}
                                        aria-invalid={Boolean(
                                            errors[`${lang.code}.subtitle`],
                                        )}
                                    />
                                    <InputError
                                        message={
                                            errors[`${lang.code}.subtitle`]
                                        }
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor={`${lang.code}-body`}>
                                        {t('admin.form.body')}
                                    </Label>
                                    <Textarea
                                        id={`${lang.code}-body`}
                                        value={form.data[lang.code].body}
                                        onChange={(e) =>
                                            setTranslation(
                                                lang.code,
                                                'body',
                                                e.target.value,
                                            )
                                        }
                                        rows={14}
                                        placeholder={t(
                                            'admin.form.bodyPlaceholder',
                                        )}
                                        aria-invalid={Boolean(
                                            errors[`${lang.code}.body`],
                                        )}
                                        className="min-h-72 leading-relaxed"
                                    />
                                    <InputError
                                        message={errors[`${lang.code}.body`]}
                                    />
                                </div>
                            </div>
                        ))}
                    </section>

                    {/* Sidebar: publishing + media */}
                    <div className="flex flex-col gap-6">
                        <section
                            aria-labelledby="publishing-heading"
                            className="grid gap-4 rounded-lg border p-5"
                        >
                            <h2
                                id="publishing-heading"
                                className="font-semibold text-headline"
                            >
                                {t('admin.form.publishing')}
                            </h2>
                            <div className="grid gap-2">
                                <Label htmlFor="status">
                                    {t('admin.form.status')}
                                </Label>
                                <select
                                    id="status"
                                    value={form.data.status}
                                    onChange={(e) =>
                                        form.setData(
                                            'status',
                                            e.target.value as ContentStatus,
                                        )
                                    }
                                    className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                                >
                                    {STATUSES.map((status) => (
                                        <option key={status} value={status}>
                                            {t(`admin.posts.status.${status}`)}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.status} />
                            </div>

                            {(
                                [
                                    ['is_featured', 'featured', 'featuredHint'],
                                    ['is_breaking', 'breaking', 'breakingHint'],
                                ] as const
                            ).map(([field, label, hint]) => (
                                <div
                                    key={field}
                                    className="flex items-start gap-3"
                                >
                                    <Checkbox
                                        id={field}
                                        checked={form.data[field]}
                                        onCheckedChange={(checked) =>
                                            form.setData(
                                                field,
                                                checked === true,
                                            )
                                        }
                                        className="mt-0.5"
                                    />
                                    <div className="grid gap-0.5">
                                        <Label htmlFor={field}>
                                            {t(`admin.form.${label}`)}
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            {t(`admin.form.${hint}`)}
                                        </p>
                                    </div>
                                </div>
                            ))}

                            {form.progress && (
                                <div className="grid gap-1.5" role="status">
                                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full bg-umt transition-all"
                                            style={{
                                                width: `${form.progress.percentage ?? 0}%`,
                                            }}
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {t('admin.form.uploading', {
                                            percent:
                                                form.progress.percentage ?? 0,
                                        })}
                                    </p>
                                </div>
                            )}

                            <div className="flex gap-2">
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                    className="flex-1"
                                >
                                    {form.processing ? (
                                        <Spinner />
                                    ) : (
                                        <Save aria-hidden="true" />
                                    )}
                                    {form.processing
                                        ? t('admin.form.saving')
                                        : t('admin.form.save')}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href={index(section.key)}>
                                        {t('admin.form.cancel')}
                                    </Link>
                                </Button>
                            </div>
                        </section>

                        <section
                            aria-labelledby="media-heading"
                            className="grid gap-5 rounded-lg border p-5"
                        >
                            <h2
                                id="media-heading"
                                className="font-semibold text-headline"
                            >
                                {t('admin.form.media')}
                            </h2>

                            <FileField
                                variant="image"
                                label={t('admin.form.image')}
                                hint={t('admin.form.imageHint')}
                                accept="image/jpeg,image/png,image/webp"
                                current={article?.image ?? null}
                                file={form.data.image}
                                removed={form.data.remove_image}
                                onSelect={(file) => form.setData('image', file)}
                                onRemove={() =>
                                    form.setData('remove_image', true)
                                }
                                onUndoRemove={() =>
                                    form.setData('remove_image', false)
                                }
                                error={errors.image}
                            />

                            <FileField
                                variant="document"
                                label={t('admin.form.document')}
                                hint={t('admin.form.documentHint')}
                                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                current={article?.document ?? null}
                                file={form.data.document}
                                removed={form.data.remove_document}
                                onSelect={(file) =>
                                    form.setData('document', file)
                                }
                                onRemove={() =>
                                    form.setData('remove_document', true)
                                }
                                onUndoRemove={() =>
                                    form.setData('remove_document', false)
                                }
                                error={errors.document}
                            />

                            <div className="grid gap-2">
                                <Label htmlFor="video_url">
                                    {t('admin.form.videoUrl')}
                                </Label>
                                <Input
                                    id="video_url"
                                    type="url"
                                    dir="ltr"
                                    inputMode="url"
                                    placeholder="https://www.youtube.com/watch?v=…"
                                    value={form.data.video_url}
                                    onChange={(e) =>
                                        form.setData(
                                            'video_url',
                                            e.target.value,
                                        )
                                    }
                                    aria-invalid={Boolean(errors.video_url)}
                                    aria-describedby="video_url-hint"
                                />
                                <p
                                    id="video_url-hint"
                                    className="text-xs text-muted-foreground"
                                >
                                    {t('admin.form.videoHint')}
                                </p>
                                <InputError message={errors.video_url} />
                            </div>
                        </section>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
