import { useEffect } from 'react';
import { useLocale } from '@/hooks/use-locale';

/**
 * Keeps <html lang dir> in sync after client-side Inertia visits
 * (the first render already gets them from the server).
 */
export function useDocumentDirection() {
    const { locale, dir } = useLocale();

    useEffect(() => {
        document.documentElement.lang = locale;
        document.documentElement.dir = dir;
    }, [locale, dir]);
}
