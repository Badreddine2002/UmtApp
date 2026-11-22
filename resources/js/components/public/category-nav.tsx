import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { isUrlActive } from '@/components/public/nav-items';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useT } from '@/hooks/use-t';

/*
 * Kept between page visits (the layout re-mounts on every Inertia visit):
 *  - the entrance animation plays only once per visit of the site;
 *  - the active indicator slides from the previous tab to the new one.
 */
let entrancePlayed = false;
let lastIndicator: { left: number; width: number } | null = null;

/** Inset of the underline inside a tab (matches px-4). */
const INSET = 16;

/**
 * Institutional-blue tab bar:
 *  - staggered entrance on first load,
 *  - hover: soft highlight + underline growing from the center,
 *  - active tab: white 4px underline that slides between tabs,
 *  - tabs centered in the bar; horizontal scroll on small screens
 *    (active tab kept in view).
 * Without JavaScript the active tab still shows a static underline.
 */
export function CategoryNav() {
    const { t } = useT();
    const { navigation } = usePage().props;
    const { currentUrl } = useCurrentUrl();
    const listRef = useRef<HTMLUListElement>(null);
    const indicatorRef = useRef<HTMLSpanElement>(null);
    const [playEntrance] = useState(() => !entrancePlayed);

    useEffect(() => {
        entrancePlayed = true;
    }, []);

    useEffect(() => {
        const list = listRef.current;
        const indicator = indicatorRef.current;

        if (!list || !indicator) {
            return;
        }

        const place = (
            position: { left: number; width: number },
            animate: boolean,
        ) => {
            indicator.style.transition = animate ? '' : 'none';
            indicator.style.width = `${position.width}px`;
            indicator.style.transform = `translateX(${position.left}px)`;
        };

        const measure = (animate: boolean) => {
            const active = list.querySelector<HTMLElement>(
                '[aria-current="page"]',
            );

            if (!active) {
                indicator.style.opacity = '0';
                list.dataset.indicator = 'ready';

                return;
            }

            const target = {
                left: active.offsetLeft + INSET,
                width: Math.max(active.offsetWidth - INSET * 2, 12),
            };

            if (animate && lastIndicator) {
                // Start from the previous tab, then slide to the new one.
                place(lastIndicator, false);
                void indicator.getBoundingClientRect();
                place(target, true);
            } else {
                place(target, false);
            }

            indicator.style.opacity = '1';
            list.dataset.indicator = 'ready';
            lastIndicator = target;

            active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        };

        measure(true);

        const onResize = () => measure(false);
        window.addEventListener('resize', onResize);
        // Widths change once the web fonts are loaded.
        document.fonts?.ready.then(() => measure(false));

        return () => window.removeEventListener('resize', onResize);
    }, [currentUrl, navigation]);

    return (
        <nav
            aria-label={t('a11y.mainNavigation')}
            className={`bg-umt ${playEntrance ? 'nav-enter' : ''}`}
        >
            {/* Scroll container: the tabs are centered when they fit, scrollable otherwise. */}
            <div className="wide-container scrollbar-none overflow-x-auto">
                <ul
                    ref={listRef}
                    className="group/nav relative mx-auto flex w-max"
                >
                    {navigation.map((item, index) => {
                        const active = isUrlActive(
                            currentUrl,
                            item.url,
                            item.key === 'home',
                        );

                        return (
                            <li
                                key={item.key}
                                className="nav-item shrink-0"
                                style={{ '--i': index } as CSSProperties}
                            >
                                <Link
                                    href={item.url}
                                    aria-current={active ? 'page' : undefined}
                                    className={[
                                        'relative block px-4 py-3.5 text-[15px] font-semibold whitespace-nowrap text-white/85',
                                        'transition-[color,background-color] duration-200 ease-out',
                                        'hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:text-white',
                                        // Hover underline, growing from the center.
                                        'before:absolute before:inset-x-4 before:bottom-0 before:h-[3px] before:origin-center before:scale-x-0 before:rounded-full before:bg-white/45 before:transition-transform before:duration-300 before:ease-out',
                                        'hover:before:scale-x-100 aria-[current=page]:before:hidden motion-reduce:before:transition-none',
                                        // Static active underline (fallback until the sliding indicator is ready).
                                        'after:absolute after:inset-x-4 after:bottom-0 after:h-indicator after:rounded-t-sm after:bg-transparent',
                                        'group-data-[indicator=ready]/nav:after:hidden aria-[current=page]:text-white aria-[current=page]:after:bg-white',
                                    ].join(' ')}
                                >
                                    {item.name}
                                </Link>
                            </li>
                        );
                    })}

                    {/* Sliding indicator of the active tab (physical left on purpose: offsetLeft). */}
                    <span
                        ref={indicatorRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 h-indicator rounded-t-sm bg-white opacity-0 transition-[transform,width,opacity] duration-[400ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] motion-reduce:transition-none"
                    />
                </ul>
            </div>
        </nav>
    );
}
