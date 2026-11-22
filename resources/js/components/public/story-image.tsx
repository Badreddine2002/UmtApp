import { Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ArticleImage } from '@/types';

type Props = {
    image: ArticleImage | null;
    /** `sizes` attribute: how wide the image is displayed. */
    sizes: string;
    /** Above-the-fold image (lead story): load eagerly with high priority. */
    priority?: boolean;
    /** Use the large rendition in the srcset (lead story, article cover). */
    large?: boolean;
    showPlay?: boolean;
    className?: string;
};

/**
 * 16:9 image on a gray placeholder (visible while loading). Lazy-loaded
 * responsive WebP renditions; a neutral tile with the emblem when the post
 * has no image.
 */
export function StoryImage({
    image,
    sizes,
    priority = false,
    large = false,
    showPlay = false,
    className,
}: Props) {
    return (
        <div
            className={cn(
                'relative aspect-video overflow-hidden bg-skeleton',
                className,
            )}
        >
            {image ? (
                <img
                    src={large ? image.large : image.card}
                    srcSet={[
                        `${image.thumb} 480w`,
                        `${image.card} 960w`,
                        large ? `${image.large} 1600w` : null,
                    ]
                        .filter(Boolean)
                        .join(', ')}
                    sizes={sizes}
                    alt=""
                    loading={priority ? 'eager' : 'lazy'}
                    fetchPriority={priority ? 'high' : 'auto'}
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                />
            ) : (
                <div className="absolute inset-0 grid place-items-center">
                    <img
                        src="/images/brand/umt-logo-160.webp"
                        alt=""
                        loading="lazy"
                        className="w-1/5 max-w-16 opacity-25 grayscale"
                    />
                </div>
            )}

            {showPlay && (
                <span
                    aria-hidden="true"
                    className="absolute start-2 bottom-2 grid size-9 place-items-center bg-navy/85 text-white"
                >
                    <Play className="size-4 fill-current" />
                </span>
            )}
        </div>
    );
}
