import { usePage } from '@inertiajs/react';
import type { Locale } from '@/i18n';

/**
 * Active locale, text direction and per-locale URLs of the current page.
 */
export function useLocale() {
    const { locale, dir, locales, localeUrls, timezone } = usePage().props;

    return {
        locale: locale as Locale,
        dir,
        isRtl: dir === 'rtl',
        locales,
        localeUrls,
        timezone,
        /** Regional tag used by Intl (ar-MA / fr-MA). */
        regional:
            locales.find((item) => item.code === locale)?.regional ?? 'ar-MA',
    };
}
