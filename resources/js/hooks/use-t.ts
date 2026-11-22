import { useCallback } from 'react';
import { useLocale } from '@/hooks/use-locale';
import { translate } from '@/i18n';
import type { Replacements, TranslationKey } from '@/i18n';

/**
 * Typed translation helper: `t('nav.home')`, `t('admin.welcome', { name })`.
 */
export function useT() {
    const { locale } = useLocale();

    const t = useCallback(
        (key: TranslationKey, replacements?: Replacements) =>
            translate(locale, key, replacements),
        [locale],
    );

    return { t, locale };
}
