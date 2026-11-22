import { Link } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { BrandLockup } from '@/components/public/brand-lockup';
import { CategoryNav } from '@/components/public/category-nav';
import { LanguageSwitcher } from '@/components/public/language-switcher';
import { MobileMenu } from '@/components/public/mobile-menu';
import { SocialLinks } from '@/components/public/social-links';
import { UmtWordmark } from '@/components/public/umt-wordmark';
import { useScrolled } from '@/hooks/use-scrolled';
import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';
import { home } from '@/routes';

/**
 * Sticky header:
 *  - white band: UMT emblem + the three institutional levels (start side),
 *    search / language / social links (end side);
 *  - institutional-blue tab bar with animated indicator.
 * The white band gets more compact once the page is scrolled.
 */
export function SiteHeader() {
    const { t, locale } = useT();
    const scrolled = useScrolled(40);

    return (
        <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_rgb(0_0_0/0.06)]">
            <div className="border-b border-rule">
                <div
                    className={cn(
                        // Three zones on large screens: lockup | UMT (center) | tools.
                        'wide-container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 transition-[height] duration-300 ease-out lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]',
                        scrolled ? 'h-16' : 'h-[84px] md:h-[112px]',
                    )}
                >
                    <div className="flex min-w-0 items-center gap-1">
                        <MobileMenu />
                        <Link
                            href={home(locale)}
                            className="group min-w-0 rounded-sm"
                            aria-label={t('nav.home')}
                        >
                            <BrandLockup compact={scrolled} />
                        </Link>
                    </div>

                    <Link
                        href={home(locale)}
                        className="hidden justify-self-center rounded-sm transition-transform duration-300 hover:scale-[1.03] lg:block"
                    >
                        <UmtWordmark compact={scrolled} />
                        <span className="sr-only">UMT — {t('nav.home')}</span>
                    </Link>

                    <div className="flex shrink-0 items-center gap-1 justify-self-end text-navy sm:gap-3">
                        <Link
                            href={`/${locale}/search`}
                            className="grid size-10 place-items-center rounded-full transition-colors duration-200 hover:bg-brand-soft hover:text-umt"
                        >
                            <Search className="size-5" aria-hidden="true" />
                            <span className="sr-only">
                                {t('header.search')}
                            </span>
                        </Link>
                        <span
                            aria-hidden="true"
                            className="hidden h-6 w-px bg-rule sm:block"
                        />
                        <LanguageSwitcher className="hidden text-navy hover:text-umt sm:flex" />
                        <span
                            aria-hidden="true"
                            className="hidden h-6 w-px bg-rule lg:block"
                        />
                        <SocialLinks className="hidden text-umt lg:flex" />
                    </div>
                </div>
            </div>

            <CategoryNav />
        </header>
    );
}
