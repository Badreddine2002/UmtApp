import { Globe } from 'lucide-react';
import { useLocale } from '@/hooks/use-locale';
import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';

type Props = {
    className?: string;
    showIcon?: boolean;
};

/**
 * Links to the current page in the other language(s). A full page load (plain
 * <a>, not an Inertia visit) guarantees the right <html lang dir> and fonts.
 */
export function LanguageSwitcher({ className, showIcon = true }: Props) {
    const { locale, locales, localeUrls } = useLocale();
    const { t } = useT();
    const others = locales.filter((item) => item.code !== locale);

    return (
        <nav
            aria-label={t('header.language')}
            className={cn('flex items-center', className)}
        >
            {showIcon && (
                <Globe
                    aria-hidden="true"
                    className="me-1.5 size-4 opacity-80"
                />
            )}
            {others.map((item) => (
                <a
                    key={item.code}
                    href={localeUrls[item.code]}
                    hrefLang={item.code}
                    lang={item.code}
                    className="px-1 text-sm font-semibold underline-offset-4 hover:underline"
                >
                    {item.name}
                </a>
            ))}
        </nav>
    );
}
