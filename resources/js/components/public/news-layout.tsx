import type { ReactNode } from 'react';
import { NewsFeed } from '@/components/public/news-feed';
import { PromoBanner } from '@/components/public/promo-banner';
import { cn } from '@/lib/utils';
import type { ArticleCard } from '@/types';

type Props = {
    children: ReactNode;
    feed: ArticleCard[];
    className?: string;
};

/**
 * Three-column page used by the homepage and section pages (full width):
 *
 *   ┌──────────┬──────────────────────────┬──────────┐
 *   │  banner  │       main content       │   news   │   (Arabic, RTL)
 *   │ (full    │   (large, up to 1080px)  │ timeline │
 *   │  width)  │                          │ (sticky) │
 *   └──────────┴──────────────────────────┴──────────┘
 *
 * The side columns grow to fill the screen margins. lg: banner + main;
 * below lg: main only. Main content is a container-query context (@container)
 * so its grids adapt to its own width.
 */
export function NewsLayout({ children, feed, className }: Props) {
    return (
        <div
            className={cn(
                'wide-container grid gap-6 py-6 md:py-8 lg:grid-cols-[minmax(220px,1fr)_minmax(0,3fr)] xl:grid-cols-[minmax(220px,1fr)_minmax(0,1080px)_minmax(220px,1fr)] xl:gap-8',
                className,
            )}
        >
            {/* Main first in the DOM (reading order), displayed in the middle. */}
            <div className="@container min-w-0 lg:col-start-2 lg:row-start-1">
                {children}
            </div>
            <PromoBanner className="lg:col-start-1 lg:row-start-1" />
            <NewsFeed items={feed} className="xl:col-start-3 xl:row-start-1" />
        </div>
    );
}
