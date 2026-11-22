import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';

type Props = {
    title: string;
    href?: string;
    id?: string;
    tone?: 'light' | 'dark';
    className?: string;
};

/**
 * Section title with a thin top rule and a "see all" link.
 */
export function SectionHeader({
    title,
    href,
    id,
    tone = 'light',
    className,
}: Props) {
    const { t } = useT();
    const dark = tone === 'dark';

    return (
        <div
            className={cn(
                'mb-5 flex items-baseline justify-between gap-4 border-t pt-3',
                dark ? 'border-white/20' : 'border-rule',
                className,
            )}
        >
            <h2
                id={id}
                className={cn(
                    'text-xl font-extrabold md:text-2xl',
                    dark ? 'text-white' : 'text-headline',
                )}
            >
                {title}
            </h2>
            {href && (
                <Link
                    href={href}
                    className={cn(
                        'inline-flex shrink-0 items-center gap-1 text-sm font-semibold hover:underline',
                        dark ? 'text-white' : 'text-brand-ink',
                    )}
                >
                    {t('home.seeAll')}
                    <span className="sr-only">: {title}</span>
                    <ArrowRight
                        className="size-4 rtl:rotate-180"
                        aria-hidden="true"
                    />
                </Link>
            )}
        </div>
    );
}
