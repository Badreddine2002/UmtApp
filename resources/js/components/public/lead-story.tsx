import { Link } from '@inertiajs/react';
import { RelativeTime } from '@/components/public/relative-time';
import { StoryImage } from '@/components/public/story-image';
import type { ArticleCard } from '@/types';

type Props = {
    lead: ArticleCard;
};

/**
 * Homepage lead story, across the full width of the main column:
 * large image, category, big headline, summary and time.
 */
export function LeadStory({ lead }: Props) {
    return (
        <article className="group relative flex flex-col gap-4">
            <StoryImage
                image={lead.image}
                sizes="(min-width: 1536px) 1080px, (min-width: 1024px) 75vw, 100vw"
                priority
                large
                showPlay={lead.has_video}
                className="@3xl:aspect-[2/1]"
            />

            <div className="flex max-w-4xl flex-col gap-3">
                {lead.category.name && (
                    <span className="text-sm font-bold text-brand-ink">
                        {lead.category.name}
                    </span>
                )}
                <h2 className="text-[1.9rem] leading-tight font-extrabold text-balance text-headline @3xl:text-[2.6rem] @5xl:text-[3rem]">
                    {lead.url ? (
                        <Link
                            href={lead.url}
                            className="underline-offset-[6px] group-hover:underline after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brand"
                        >
                            {lead.title}
                        </Link>
                    ) : (
                        lead.title
                    )}
                </h2>
                {lead.subtitle && (
                    <p className="text-lg leading-relaxed text-body @3xl:text-xl">
                        {lead.subtitle}
                    </p>
                )}
                <RelativeTime date={lead.published_at} />
            </div>
        </article>
    );
}
