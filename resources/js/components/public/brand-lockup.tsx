import { MapPin } from 'lucide-react';
import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';

type Props = {
    /** "dark" text on the white header, "light" text on the navy footer. */
    tone?: 'dark' | 'light';
    /** Scrolled header: smaller emblem, the regional tag collapses. */
    compact?: boolean;
    className?: string;
};

const LOGO_SRCSET =
    '/images/brand/umt-logo-160.webp 160w, /images/brand/umt-logo-320.webp 320w';

/**
 * Institutional lockup, in hierarchical order:
 *
 *   [emblem] ┃ الاتحاد المغربي للشغل           ← organisation (bold, largest)
 *            ┃ الجامعة الوطنية للصحة           ← federation (institutional blue)
 *            ┃ (📍 المكتب الجهوي بني ملال خنيفرة) ← regional office (tag)
 *
 * Put it inside a link with the `group` class to get the hover effect.
 */
export function BrandLockup({
    tone = 'dark',
    compact = false,
    className,
}: Props) {
    const { t } = useT();
    const light = tone === 'light';

    return (
        <span
            className={cn(
                'flex min-w-0 items-center gap-3 md:gap-4',
                className,
            )}
        >
            {/* Emblem */}
            <span
                className={cn(
                    'grid shrink-0 place-items-center transition-[width,height,transform] duration-300 ease-out group-hover:scale-[1.04]',
                    light && 'rounded-md bg-white p-1.5 shadow-sm',
                    compact ? 'size-11' : 'size-[52px] md:size-[76px]',
                )}
            >
                <img
                    src="/images/brand/umt-logo-160.webp"
                    srcSet={LOGO_SRCSET}
                    sizes="76px"
                    width={160}
                    height={153}
                    alt=""
                    decoding="async"
                    className="h-full w-full object-contain"
                />
            </span>

            {/* Accent bar */}
            <span
                aria-hidden="true"
                className={cn(
                    'w-[3px] shrink-0 self-stretch rounded-full transition-[margin] duration-300',
                    compact ? 'my-2' : 'my-1.5',
                    light ? 'bg-[#9cc7f2]' : 'bg-umt',
                )}
            />

            {/* Names */}
            <span className="flex min-w-0 flex-col font-display">
                <span
                    className={cn(
                        'leading-[1.3] font-bold transition-[font-size] duration-300',
                        !light && 'sm:whitespace-nowrap',
                        light ? 'text-white' : 'text-navy',
                        compact
                            ? 'text-[17px] md:text-xl'
                            : 'text-lg sm:text-[22px] md:text-[27px]',
                    )}
                >
                    {t('site.name')}
                </span>

                <span
                    className={cn(
                        'leading-[1.4] font-semibold transition-[font-size] duration-300',
                        !light && 'sm:whitespace-nowrap',
                        light ? 'text-[#9cc7f2]' : 'text-umt',
                        compact
                            ? 'text-[13px] md:text-sm'
                            : 'text-sm md:text-[17px]',
                    )}
                >
                    {t('site.federation')}
                </span>

                {/* Regional office tag: collapses smoothly in compact mode. */}
                <span
                    className={cn(
                        'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                        compact
                            ? 'grid-rows-[0fr] opacity-0'
                            : 'grid-rows-[1fr] opacity-100',
                    )}
                >
                    <span className="overflow-hidden">
                        <span
                            className={cn(
                                'mt-1.5 inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] leading-[1.5] font-medium md:text-[13px]',
                                light
                                    ? 'bg-white/10 text-white/90'
                                    : 'bg-brand-soft text-umt',
                            )}
                        >
                            <MapPin
                                className="size-3 shrink-0 md:size-3.5"
                                aria-hidden="true"
                            />
                            <span className="truncate">{t('site.office')}</span>
                        </span>
                    </span>
                </span>
            </span>
        </span>
    );
}
