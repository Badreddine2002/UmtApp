import { Link, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import { useState } from 'react';
import { BrandLockup } from '@/components/public/brand-lockup';
import { LanguageSwitcher } from '@/components/public/language-switcher';
import { isUrlActive } from '@/components/public/nav-items';
import { SocialLinks } from '@/components/public/social-links';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useLocale } from '@/hooks/use-locale';
import { useT } from '@/hooks/use-t';

/**
 * Hamburger + slide-in drawer for small screens. Opens from the start side
 * (right in Arabic, left in French).
 */
export function MobileMenu() {
    const { t } = useT();
    const { navigation } = usePage().props;
    const { isRtl } = useLocale();
    const { currentUrl } = useCurrentUrl();
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                className="-ms-2 grid size-10 shrink-0 place-items-center rounded-full text-navy transition-colors hover:bg-brand-soft md:hidden"
                aria-label={t('a11y.openMenu')}
            >
                <Menu className="size-6" aria-hidden="true" />
            </SheetTrigger>

            <SheetContent
                side={isRtl ? 'right' : 'left'}
                className="w-[85vw] max-w-sm gap-0 rounded-none border-0 p-0"
            >
                <div className="flex items-center border-b-4 border-umt px-4 py-4 pe-12">
                    <BrandLockup />
                </div>
                <SheetTitle className="sr-only">{t('header.menu')}</SheetTitle>
                <SheetDescription className="sr-only">
                    {t('a11y.mainNavigation')}
                </SheetDescription>

                <nav
                    aria-label={t('a11y.mainNavigation')}
                    className="flex-1 overflow-y-auto"
                >
                    <ul>
                        {navigation.map((item) => {
                            const active = isUrlActive(
                                currentUrl,
                                item.url,
                                item.key === 'home',
                            );

                            return (
                                <li
                                    key={item.key}
                                    className="border-b border-rule"
                                >
                                    <Link
                                        href={item.url}
                                        onClick={() => setOpen(false)}
                                        aria-current={
                                            active ? 'page' : undefined
                                        }
                                        className="block border-s-4 border-transparent px-4 py-3.5 text-base font-semibold text-headline transition-colors duration-200 hover:bg-surface-alt hover:text-umt aria-[current=page]:border-umt aria-[current=page]:bg-brand-soft aria-[current=page]:text-umt"
                                    >
                                        {item.name}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="flex items-center justify-between gap-4 border-t border-rule px-4 py-3 text-headline">
                    <LanguageSwitcher />
                    <SocialLinks className="text-umt" />
                </div>
            </SheetContent>
        </Sheet>
    );
}
