import { cn } from '@/lib/utils';

type Props = {
    compact?: boolean;
    className?: string;
};

/**
 * "UMT" block wordmark (one letter per square), centered in the header.
 * Always left-to-right so it never reads "TMU" on Arabic pages.
 */
export function UmtWordmark({ compact = false, className }: Props) {
    return (
        <span
            dir="ltr"
            aria-hidden="true"
            className={cn(
                'flex items-center',
                compact ? 'gap-1' : 'gap-1.5',
                className,
            )}
        >
            {['U', 'M', 'T'].map((letter) => (
                <span
                    key={letter}
                    className={cn(
                        'grid place-items-center bg-umt font-latin leading-none font-extrabold text-white transition-all duration-300 ease-out',
                        compact ? 'size-8 text-lg' : 'size-11 text-[26px]',
                    )}
                >
                    {letter}
                </span>
            ))}
        </span>
    );
}
