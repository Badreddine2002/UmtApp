import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';

type Props = {
    /** Text color of the name: "light" on blue/navy, "dark" on white. */
    tone?: 'light' | 'dark';
    /** Smaller version (scrolled header, sidebars). */
    compact?: boolean;
    /** White tile behind the emblem, required on colored backgrounds. */
    badge?: boolean;
    /** Show the organisation name next to the emblem. */
    showName?: boolean;
    /** Explicit emblem size in px (overrides compact). */
    size?: number;
    className?: string;
};

const LOGO_SRC = '/images/brand/umt-logo-160.webp';
const LOGO_SRCSET =
    '/images/brand/umt-logo-160.webp 160w, /images/brand/umt-logo-320.webp 320w, /images/brand/umt-logo-640.webp 640w';

/**
 * Official UMT emblem (+ optional name). On the blue header and the navy
 * footer it sits on a white tile so the blue disc and black lettering stay
 * visible.
 */
export function SiteLogo({
    tone = 'light',
    compact = false,
    badge = false,
    showName = true,
    size: sizeOverride,
    className,
}: Props) {
    const { t } = useT();
    const size = sizeOverride ?? (compact ? 40 : 56);

    return (
        <span className={cn('inline-flex items-center gap-3', className)}>
            <span
                className={cn(
                    'grid shrink-0 place-items-center transition-all duration-200',
                    badge && 'rounded-sm bg-white p-0.5 shadow-sm',
                )}
                style={{ width: size, height: size }}
            >
                <img
                    src={LOGO_SRC}
                    srcSet={LOGO_SRCSET}
                    sizes={`${size}px`}
                    width={160}
                    height={153}
                    alt={showName ? '' : t('site.name')}
                    className="h-full w-full object-contain"
                    decoding="async"
                />
            </span>
            {showName && (
                <span
                    className={cn(
                        'leading-tight font-extrabold whitespace-nowrap transition-all duration-200',
                        tone === 'light' ? 'text-white' : 'text-navy',
                        compact ? 'text-base' : 'text-lg md:text-xl',
                    )}
                >
                    {t('site.name')}
                </span>
            )}
        </span>
    );
}
