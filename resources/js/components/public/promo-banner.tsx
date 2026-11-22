import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';

type Props = {
    className?: string;
};

/**
 * "70 years" banner in the start-side column (right in Arabic), displayed
 * across the full width of the column, without background or frame.
 * Hidden on small screens.
 */
export function PromoBanner({ className }: Props) {
    const { t } = useT();

    return (
        <aside
            aria-label={t('home.bannerLabel')}
            className={cn('hidden lg:block', className)}
        >
            <img
                src="/images/brand/umt-70-banner-320.webp"
                srcSet="/images/brand/umt-70-banner-320.webp 320w, /images/brand/umt-70-banner-422.webp 422w"
                sizes="(min-width: 1536px) 360px, 25vw"
                width={422}
                height={1280}
                alt={t('home.bannerAlt')}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
            />
        </aside>
    );
}
