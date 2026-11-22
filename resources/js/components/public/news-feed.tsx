import { Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { RelativeTime } from '@/components/public/relative-time';
import { StoryImage } from '@/components/public/story-image';
import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';
import type { ArticleCard } from '@/types';

type Props = {
    items: ArticleCard[];
    className?: string;
};

/**
 * "آخر الأخبار" live timeline filling the end-side column (left in Arabic):
 * sticky, always the height of the screen, scrolls on its own.
 * Shown on extra-large screens (xl+).
 */
export function NewsFeed({ items, className }: Props) {
    const { t } = useT();
    const { navigation } = usePage().props;
    const newsUrl = navigation.find((item) => item.key === 'news')?.url;

    return (
        <aside
            aria-labelledby="feed-heading"
            className={cn('hidden xl:block', className)}
        >
            <div className="sticky top-[124px] flex h-[calc(100svh-140px)] min-h-[520px] flex-col border border-rule bg-surface">
                <div className="flex items-center gap-2.5 border-b-2 border-umt px-4 py-3">
                    <span className="relative flex size-2.5" aria-hidden="true">
                        <span className="absolute inline-flex size-full rounded-full bg-umt opacity-60 motion-safe:animate-ping" />
                        <span className="relative inline-flex size-2.5 rounded-full bg-umt" />
                    </span>
                    <h2
                        id="feed-heading"
                        className="text-lg font-extrabold text-headline"
                    >
                        {t('home.latestNews')}
                    </h2>
                </div>

                {items.length === 0 ? (
                    <p className="p-4 text-sm text-meta">
                        {t('home.emptyTitle')}
                    </p>
                ) : (
                    <ol className="flex-1 scrollbar-thin overflow-y-auto px-4">
                        {items.map((item, index) => (
                            <li
                                key={item.id}
                                className={cn(
                                    'group relative border-b border-rule py-3.5 ps-5 last:border-b-0',
                                    // Timeline: vertical rule + dot at the start side.
                                    'before:absolute before:start-[3px] before:top-0 before:bottom-0 before:w-px before:bg-rule first:before:top-5 last:before:bottom-auto last:before:h-5',
                                )}
                            >
                                <span
                                    aria-hidden="true"
                                    className="absolute start-0 top-[1.15rem] size-[7px] rounded-full bg-umt ring-4 ring-brand-soft transition-transform duration-200 group-hover:scale-125"
                                />
                                {index === 0 && item.image && (
                                    <StoryImage
                                        image={item.image}
                                        sizes="300px"
                                        showPlay={item.has_video}
                                        className="mb-2.5"
                                    />
                                )}
                                <div className="flex flex-wrap items-center gap-x-2 text-xs">
                                    <RelativeTime
                                        date={item.published_at}
                                        className="text-xs font-semibold text-umt"
                                    />
                                    {item.category.name && (
                                        <span className="text-meta">
                                            {item.category.name}
                                        </span>
                                    )}
                                </div>
                                {item.url ? (
                                    <Link
                                        href={item.url}
                                        className="mt-1 block text-[15px] leading-snug font-bold text-headline underline-offset-4 group-hover:underline after:absolute after:inset-0"
                                    >
                                        {item.title}
                                    </Link>
                                ) : (
                                    <p className="mt-1 text-[15px] font-bold">
                                        {item.title}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ol>
                )}

                {newsUrl && (
                    <Link
                        href={newsUrl}
                        className="flex items-center justify-center gap-1.5 border-t border-rule px-4 py-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-soft"
                    >
                        {t('home.allNews')}
                        <ArrowRight
                            className="size-4 rtl:rotate-180"
                            aria-hidden="true"
                        />
                    </Link>
                )}
            </div>
        </aside>
    );
}
