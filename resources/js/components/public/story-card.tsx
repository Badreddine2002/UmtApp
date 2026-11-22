import { Link } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import { RelativeTime } from '@/components/public/relative-time';
import { StoryImage } from '@/components/public/story-image';
import { cn } from '@/lib/utils';
import type { ArticleCard } from '@/types';

type Variant = 'default' | 'compact' | 'text' | 'dark';

type Props = {
    article: ArticleCard;
    variant?: Variant;
    showSummary?: boolean;
    showCategory?: boolean;
    /** `sizes` for the image (default: 4-column grid). */
    sizes?: string;
    headingLevel?: 'h2' | 'h3';
    className?: string;
};

/**
 * Editorial card. The whole card is clickable through a stretched link on
 * the headline (one link per card, good for screen readers); hovering
 * underlines the headline.
 *
 * - default: 16:9 image on top
 * - compact: small image at the start side (secondary stories)
 * - text:    no image
 * - dark:    white text, for the navy video section
 */
export function StoryCard({
    article,
    variant = 'default',
    showSummary = false,
    showCategory = true,
    sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw',
    headingLevel: Heading = 'h3',
    className,
}: Props) {
    const dark = variant === 'dark';
    const withImage = variant !== 'text';

    return (
        <article
            className={cn(
                'group relative',
                variant === 'compact' ? 'flex gap-3' : 'flex flex-col gap-2.5',
                className,
            )}
        >
            {withImage && (
                <StoryImage
                    image={article.image}
                    sizes={variant === 'compact' ? '144px' : sizes}
                    showPlay={article.has_video}
                    className={cn(variant === 'compact' && 'w-36 shrink-0')}
                />
            )}

            <div className="flex min-w-0 flex-col gap-1.5">
                {showCategory && article.category.name && (
                    <span
                        className={cn(
                            'text-[13px] font-bold',
                            dark ? 'text-[#7fb6ef]' : 'text-brand-ink',
                        )}
                    >
                        {article.category.name}
                    </span>
                )}

                <Heading
                    className={cn(
                        'leading-snug font-bold text-balance',
                        variant === 'compact' ? 'text-base' : 'text-lg',
                        dark ? 'text-white' : 'text-headline',
                    )}
                >
                    {article.url ? (
                        <Link
                            href={article.url}
                            className="underline-offset-4 group-hover:underline after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brand"
                        >
                            {article.title}
                        </Link>
                    ) : (
                        article.title
                    )}
                </Heading>

                {showSummary && article.subtitle && (
                    <p
                        className={cn(
                            'line-clamp-2 text-[15px] leading-relaxed',
                            dark ? 'text-white/75' : 'text-body',
                        )}
                    >
                        {article.subtitle}
                    </p>
                )}

                <div className="flex items-center gap-2">
                    <RelativeTime
                        date={article.published_at}
                        className={dark ? 'text-white/65' : undefined}
                    />
                    {article.has_document && (
                        <FileText
                            className={cn(
                                'size-3.5',
                                dark ? 'text-white/65' : 'text-meta',
                            )}
                            aria-hidden="true"
                        />
                    )}
                </div>
            </div>
        </article>
    );
}
