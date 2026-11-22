/**
 * Date helpers. All dates are displayed in the Africa/Casablanca timezone,
 * formatted with the regional locale (ar-MA uses Moroccan month names and
 * Western digits, e.g. "21 نونبر 2026").
 */

const TIMEZONE = 'Africa/Casablanca';

type DateInput = string | number | Date;

const toDate = (value: DateInput): Date =>
    value instanceof Date ? value : new Date(value);

export function formatDate(
    value: DateInput,
    regional: string,
    options: Intl.DateTimeFormatOptions = { dateStyle: 'long' },
): string {
    return new Intl.DateTimeFormat(regional, {
        timeZone: TIMEZONE,
        ...options,
    }).format(toDate(value));
}

export function formatDateTime(value: DateInput, regional: string): string {
    return formatDate(value, regional, {
        dateStyle: 'long',
        timeStyle: 'short',
    });
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 60 * 60 * 24 * 365],
    ['month', 60 * 60 * 24 * 30],
    ['week', 60 * 60 * 24 * 7],
    ['day', 60 * 60 * 24],
    ['hour', 60 * 60],
    ['minute', 60],
];

/**
 * "منذ 3 ساعات" / "il y a 3 heures". Falls back to a full date after 7 days,
 * which is the usual editorial convention on news sites.
 */
export function relativeTime(
    value: DateInput,
    regional: string,
    now: Date = new Date(),
): string {
    const seconds = Math.round(
        (toDate(value).getTime() - now.getTime()) / 1000,
    );
    const absolute = Math.abs(seconds);

    if (absolute >= 60 * 60 * 24 * 7) {
        return formatDate(value, regional);
    }

    const formatter = new Intl.RelativeTimeFormat(regional, {
        numeric: 'auto',
    });

    for (const [unit, unitSeconds] of UNITS) {
        if (absolute >= unitSeconds) {
            return formatter.format(Math.round(seconds / unitSeconds), unit);
        }
    }

    return formatter.format(0, 'minute');
}
