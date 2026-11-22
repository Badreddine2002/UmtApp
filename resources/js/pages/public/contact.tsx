import { useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { NewsLayout } from '@/components/public/news-layout';
import { SeoHead } from '@/components/public/seo-head';
import { SocialLinks } from '@/components/public/social-links';
import { useT } from '@/hooks/use-t';
import PublicLayout from '@/layouts/public-layout';
import { cn } from '@/lib/utils';
import { store } from '@/routes/contact';
import type { ArticleCard, SeoData } from '@/types';

type Props = {
    feed: ArticleCard[];
    seo: SeoData;
};

type FormShape = {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
    /** Honeypot (hidden from humans). */
    website: string;
};

const inputClass =
    'w-full border border-rule bg-surface px-3.5 py-2.5 text-headline outline-none transition-[border-color,box-shadow] placeholder:text-body/50 focus:border-umt focus:ring-2 focus:ring-umt/20 aria-[invalid=true]:border-red-500';

/**
 * Contact page: form (stored in the admin inbox) + contact details.
 */
export default function Contact({ feed, seo }: Props) {
    const { t, locale } = useT();
    const { site, flash } = usePage().props;

    const form = useForm<FormShape>({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        website: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(store.url(locale), {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    const field = (
        name: Exclude<keyof FormShape, 'website' | 'message'>,
        label: string,
        props: {
            type?: string;
            dir?: 'ltr';
            required?: boolean;
            autoComplete?: string;
        } = {},
    ) => (
        <div className="grid gap-1.5">
            <label
                htmlFor={name}
                className="text-sm font-semibold text-headline"
            >
                {label}
            </label>
            <input
                id={name}
                name={name}
                type={props.type ?? 'text'}
                dir={props.dir}
                required={props.required}
                autoComplete={props.autoComplete}
                value={form.data[name]}
                onChange={(e) => form.setData(name, e.target.value)}
                aria-invalid={Boolean(form.errors[name])}
                className={cn(inputClass, props.dir === 'ltr' && 'text-start')}
            />
            <InputError message={form.errors[name]} />
        </div>
    );

    const details = [
        {
            icon: MapPin,
            value: [site.city, site.country]
                .filter(Boolean)
                .join(locale === 'ar' ? '، ' : ', '),
            href: null,
        },
        {
            icon: Phone,
            value: site.phone,
            href: site.phone ? `tel:${site.phone.replace(/\s+/g, '')}` : null,
            ltr: true,
        },
        {
            icon: Mail,
            value: site.email,
            href: site.email ? `mailto:${site.email}` : null,
            ltr: true,
        },
    ].filter((item) => item.value);

    return (
        <PublicLayout>
            <SeoHead seo={seo} />

            <div className="border-b border-rule bg-surface-alt">
                <div className="wide-container py-6 md:py-8">
                    <h1 className="border-s-4 border-brand ps-4 text-3xl font-extrabold text-headline md:text-4xl">
                        {t('contact.title')}
                    </h1>
                    <p className="mt-3 max-w-2xl ps-5 text-body">
                        {t('contact.intro')}
                    </p>
                </div>
            </div>

            <NewsLayout feed={feed}>
                <div className="grid gap-8 @4xl:grid-cols-[minmax(0,1fr)_300px]">
                    <section aria-labelledby="contact-form-title">
                        <h2
                            id="contact-form-title"
                            className="mb-5 border-t border-headline pt-3 text-xl font-bold text-headline"
                        >
                            {t('contact.formTitle')}
                        </h2>

                        {flash.success && (
                            <p
                                role="status"
                                className="mb-5 flex items-start gap-2.5 border border-green-200 bg-green-50 px-4 py-3 text-green-800"
                            >
                                <CheckCircle2
                                    className="mt-0.5 size-5 shrink-0"
                                    aria-hidden="true"
                                />
                                {flash.success}
                            </p>
                        )}

                        <form
                            onSubmit={submit}
                            noValidate
                            className="grid gap-4"
                        >
                            <div className="grid gap-4 @xl:grid-cols-2">
                                {field('name', t('contact.name'), {
                                    required: true,
                                    autoComplete: 'name',
                                })}
                                {field('email', t('contact.email'), {
                                    type: 'email',
                                    dir: 'ltr',
                                    required: true,
                                    autoComplete: 'email',
                                })}
                                {field('phone', t('contact.phone'), {
                                    type: 'tel',
                                    dir: 'ltr',
                                    autoComplete: 'tel',
                                })}
                                {field('subject', t('contact.subject'), {
                                    required: true,
                                })}
                            </div>

                            <div className="grid gap-1.5">
                                <label
                                    htmlFor="message"
                                    className="text-sm font-semibold text-headline"
                                >
                                    {t('contact.message')}
                                </label>
                                <textarea
                                    id="message"
                                    name="message"
                                    rows={7}
                                    required
                                    value={form.data.message}
                                    onChange={(e) =>
                                        form.setData('message', e.target.value)
                                    }
                                    aria-invalid={Boolean(form.errors.message)}
                                    className={cn(inputClass, 'resize-y')}
                                />
                                <InputError message={form.errors.message} />
                            </div>

                            {/* Honeypot: invisible to people, filled by bots. */}
                            <div
                                aria-hidden="true"
                                className="absolute -start-[9999px] h-px w-px overflow-hidden"
                            >
                                <label htmlFor="website">Website</label>
                                <input
                                    id="website"
                                    name="website"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={form.data.website}
                                    onChange={(e) =>
                                        form.setData('website', e.target.value)
                                    }
                                />
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="inline-flex items-center gap-2 bg-umt px-6 py-3 font-bold text-white transition-colors hover:bg-brand-ink focus-visible:ring-2 focus-visible:ring-umt focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-60"
                                >
                                    <Send
                                        className="size-4 rtl:-scale-x-100"
                                        aria-hidden="true"
                                    />
                                    {form.processing
                                        ? t('contact.sending')
                                        : t('contact.send')}
                                </button>
                            </div>
                        </form>
                    </section>

                    <aside
                        aria-labelledby="contact-details-title"
                        className="@4xl:pt-0"
                    >
                        <div className="bg-surface-alt p-5">
                            <h2
                                id="contact-details-title"
                                className="mb-4 text-lg font-bold text-headline"
                            >
                                {t('contact.details')}
                            </h2>
                            <ul className="space-y-3.5">
                                {details.map(
                                    ({ icon: Icon, value, href, ltr }) => (
                                        <li
                                            key={value}
                                            className="flex items-start gap-3"
                                        >
                                            <span className="grid size-9 shrink-0 place-items-center bg-umt text-white">
                                                <Icon
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            {href ? (
                                                <a
                                                    href={href}
                                                    dir={
                                                        ltr ? 'ltr' : undefined
                                                    }
                                                    className="pt-1.5 font-semibold break-all text-headline hover:text-umt hover:underline"
                                                >
                                                    {value}
                                                </a>
                                            ) : (
                                                <span className="pt-1.5 font-semibold text-headline">
                                                    {value}
                                                </span>
                                            )}
                                        </li>
                                    ),
                                )}
                            </ul>
                            <SocialLinks className="-ms-2 mt-4 text-umt" />
                        </div>
                    </aside>
                </div>
            </NewsLayout>
        </PublicLayout>
    );
}
