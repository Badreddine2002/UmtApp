import type { Locale, TranslationKey } from '@/i18n';

export type PublicNavItem = {
    key: string;
    label: TranslationKey;
    /** Path after the locale prefix ('' = homepage). */
    path: string;
};

/**
 * Main sections. Static in phase 1; driven by the categories table in phase 3
 * (category slugs will then be localized).
 */
export const publicNavItems: PublicNavItem[] = [
    { key: 'home', label: 'nav.home', path: '' },
    { key: 'news', label: 'nav.news', path: 'news' },
    { key: 'activities', label: 'nav.activities', path: 'activities' },
    { key: 'communiques', label: 'nav.communiques', path: 'communiques' },
    { key: 'struggles', label: 'nav.struggles', path: 'categories/struggles' },
    {
        key: 'social-dialogue',
        label: 'nav.socialDialogue',
        path: 'categories/social-dialogue',
    },
    { key: 'training', label: 'nav.training', path: 'categories/training' },
    { key: 'women', label: 'nav.women', path: 'categories/women' },
    { key: 'youth', label: 'nav.youth', path: 'categories/youth' },
    { key: 'partnerships', label: 'nav.partnerships', path: 'partnerships' },
    { key: 'structures', label: 'nav.structures', path: 'structures' },
    { key: 'opinion', label: 'nav.opinion', path: 'opinion' },
];

export const navHref = (locale: Locale, path: string): string =>
    path === '' ? `/${locale}` : `/${locale}/${path}`;

export const isNavActive = (
    currentPath: string,
    href: string,
    isHome: boolean,
): boolean =>
    isHome
        ? currentPath === href || currentPath === `${href}/`
        : currentPath === href || currentPath.startsWith(`${href}/`);

const decode = (path: string): string => {
    try {
        return decodeURIComponent(path).replace(/\/+$/, '');
    } catch {
        return path.replace(/\/+$/, '');
    }
};

/**
 * Active state for database-driven navigation URLs (Arabic slugs are
 * percent-encoded, so both sides are decoded before comparing).
 */
export const isUrlActive = (
    currentPath: string,
    url: string,
    exact: boolean,
): boolean => {
    const current = decode(currentPath);
    const target = decode(url);

    return exact
        ? current === target
        : current === target || current.startsWith(`${target}/`);
};
