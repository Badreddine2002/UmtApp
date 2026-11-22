import { Link } from '@inertiajs/react';
import { DirectionProvider } from '@radix-ui/react-direction';
import { Globe } from 'lucide-react';
import { SiteLogo } from '@/components/public/site-logo';
import { useDocumentDirection } from '@/hooks/use-document-direction';
import { useLocale } from '@/hooks/use-locale';
import { useT } from '@/hooks/use-t';
import { home } from '@/routes';
import { switchMethod } from '@/routes/locale';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { dir, locale, locales } = useLocale();
    const { t } = useT();
    useDocumentDirection();

    return (
        <DirectionProvider dir={dir}>
            <div className="flex min-h-svh flex-col bg-surface-alt">
                <div className="bg-umt">
                    <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
                        <Link href={home(locale)} aria-label={t('nav.home')}>
                            <SiteLogo badge compact />
                        </Link>
                        <nav
                            aria-label={t('header.language')}
                            className="flex items-center gap-1.5 text-white"
                        >
                            <Globe
                                className="size-4 opacity-80"
                                aria-hidden="true"
                            />
                            {locales
                                .filter((item) => item.code !== locale)
                                .map((item) => (
                                    <a
                                        key={item.code}
                                        href={switchMethod(item.code).url}
                                        hrefLang={item.code}
                                        lang={item.code}
                                        className="text-sm font-semibold hover:underline"
                                    >
                                        {item.name}
                                    </a>
                                ))}
                        </nav>
                    </div>
                </div>

                <div className="flex flex-1 items-center justify-center p-6 md:p-10">
                    <div className="w-full max-w-sm border border-rule bg-surface p-6 sm:p-8">
                        <div className="mb-6 space-y-1.5 text-center">
                            <h1 className="text-xl font-bold text-headline">
                                {title}
                            </h1>
                            {description && (
                                <p className="text-sm text-meta">
                                    {description}
                                </p>
                            )}
                        </div>
                        {children}
                    </div>
                </div>
            </div>
        </DirectionProvider>
    );
}
