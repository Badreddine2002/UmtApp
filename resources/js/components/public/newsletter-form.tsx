import { useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Send } from 'lucide-react';
import type { FormEvent } from 'react';
import { useT } from '@/hooks/use-t';
import { store } from '@/routes/newsletter';

/**
 * Newsletter sign-up (footer). Subscribers appear in the admin under
 * "المشتركون في النشرة".
 */
export function NewsletterForm() {
    const { t, locale } = useT();
    const { flash } = usePage().props;
    const form = useForm({ email: '', website: '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(store.url(locale), {
            errorBag: 'newsletter',
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <div>
            <h2
                id="footer-newsletter"
                className="mb-2 text-sm font-bold text-white"
            >
                {t('newsletter.title')}
            </h2>
            <p className="mb-3 text-sm text-white/70">{t('newsletter.body')}</p>

            {flash.newsletter ? (
                <p
                    role="status"
                    className="flex items-center gap-2 text-sm font-semibold text-[#9cc7f2]"
                >
                    <CheckCircle2
                        className="size-4 shrink-0"
                        aria-hidden="true"
                    />
                    {flash.newsletter}
                </p>
            ) : (
                <form
                    onSubmit={submit}
                    noValidate
                    aria-labelledby="footer-newsletter"
                >
                    <div className="flex">
                        <label htmlFor="newsletter-email" className="sr-only">
                            {t('newsletter.placeholder')}
                        </label>
                        <input
                            id="newsletter-email"
                            type="email"
                            dir="ltr"
                            required
                            autoComplete="email"
                            placeholder={t('newsletter.placeholder')}
                            value={form.data.email}
                            onChange={(e) =>
                                form.setData('email', e.target.value)
                            }
                            aria-invalid={Boolean(form.errors.email)}
                            className="min-w-0 flex-1 border border-white/25 bg-white/10 px-3 py-2 text-sm text-white outline-none placeholder:text-white/50 focus:border-white/70 focus:bg-white/15 rtl:placeholder:text-right"
                        />
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex shrink-0 items-center gap-1.5 bg-brand px-4 text-sm font-bold text-white transition-colors hover:bg-[#4a9bec] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none disabled:opacity-60"
                        >
                            <Send
                                className="size-4 rtl:-scale-x-100"
                                aria-hidden="true"
                            />
                            {t('newsletter.subscribe')}
                        </button>
                    </div>
                    {form.errors.email && (
                        <p className="mt-1.5 text-sm text-red-300">
                            {form.errors.email}
                        </p>
                    )}
                    {/* Honeypot */}
                    <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        value={form.data.website}
                        onChange={(e) =>
                            form.setData('website', e.target.value)
                        }
                        className="absolute -start-[9999px] h-px w-px opacity-0"
                    />
                </form>
            )}
        </div>
    );
}
