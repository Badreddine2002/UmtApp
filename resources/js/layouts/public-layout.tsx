import { DirectionProvider } from '@radix-ui/react-direction';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/public/site-footer';
import { SiteHeader } from '@/components/public/site-header';
import { useDocumentDirection } from '@/hooks/use-document-direction';
import { useLocale } from '@/hooks/use-locale';
import { useT } from '@/hooks/use-t';

type Props = {
    children: ReactNode;
};

/**
 * Shell of every public page: skip link, sticky header, <main>, footer.
 * Mirrors automatically between RTL (ar) and LTR (fr).
 */
export default function PublicLayout({ children }: Props) {
    const { dir } = useLocale();
    const { t } = useT();
    useDocumentDirection();

    return (
        <DirectionProvider dir={dir}>
            <div className="flex min-h-svh flex-col bg-surface text-body">
                <a
                    href="#main-content"
                    className="sr-only z-50 bg-brand-ink px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
                >
                    {t('a11y.skipToContent')}
                </a>

                <SiteHeader />

                <main
                    id="main-content"
                    tabIndex={-1}
                    className="flex-1 outline-none"
                >
                    {children}
                </main>

                <SiteFooter />
            </div>
        </DirectionProvider>
    );
}
