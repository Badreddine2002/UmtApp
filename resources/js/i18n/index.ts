import ar from './ar';
import fr from './fr';

export type Dictionary = typeof ar;
export type Locale = 'ar' | 'fr';

/** Every dot-separated path to a string in the dictionary, e.g. "nav.home". */
type Leaves<T, Prefix extends string = ''> = {
    [K in keyof T & string]: T[K] extends string
        ? `${Prefix}${K}`
        : Leaves<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

export type TranslationKey = Leaves<Dictionary>;

export type Replacements = Record<string, string | number>;

export const dictionaries: Record<Locale, Dictionary> = { ar, fr };

export function translate(
    locale: Locale,
    key: TranslationKey,
    replacements: Replacements = {},
): string {
    const value = key
        .split('.')
        .reduce<unknown>(
            (node, segment) =>
                node && typeof node === 'object'
                    ? (node as Record<string, unknown>)[segment]
                    : undefined,
            dictionaries[locale] ?? dictionaries.ar,
        );

    if (typeof value !== 'string') {
        return key;
    }

    return Object.entries(replacements).reduce(
        (text, [name, replacement]) =>
            text.replaceAll(`:${name}`, String(replacement)),
        value,
    );
}
