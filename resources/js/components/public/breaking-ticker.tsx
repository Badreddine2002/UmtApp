import { Link } from '@inertiajs/react';
import { useT } from '@/hooks/use-t';
import type { BreakingItem } from '@/types';

type Props = {
    items: BreakingItem[];
};

/**
 * Breaking-news banner under the navigation. Static (no auto-scrolling, so
 * it stays readable and motion-safe); extra items scroll horizontally.
 * Uses the darker brand blue so white text keeps a 5.4:1 contrast.
 */
export function BreakingTicker({ items }: Props) {
    const { t } = useT();

    if (items.length === 0) {
        return null;
    }

    return (
        <div
            className="bg-brand-ink text-white"
            role="region"
            aria-label={t('header.breaking')}
        >
            <div className="wide-container flex items-center gap-3 py-2.5">
                <span className="shrink-0 bg-white px-2 py-0.5 text-sm font-extrabold text-brand-ink">
                    {t('header.breaking')}
                </span>
                <ul className="scrollbar-none flex min-w-0 gap-6 overflow-x-auto">
                    {items.map((item) => (
                        <li
                            key={item.id}
                            className="shrink-0 text-[15px] font-bold whitespace-nowrap"
                        >
                            {item.url ? (
                                <Link
                                    href={item.url}
                                    className="underline-offset-4 hover:underline"
                                >
                                    {item.title}
                                </Link>
                            ) : (
                                item.title
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
