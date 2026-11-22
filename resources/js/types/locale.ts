import type { Locale } from '@/i18n';

export type LocaleOption = {
    code: Locale;
    name: string;
    dir: 'rtl' | 'ltr';
    regional: string;
};
