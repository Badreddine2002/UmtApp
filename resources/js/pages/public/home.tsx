import { Link } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import { BreakingTicker } from '@/components/public/breaking-ticker';
import { LeadStory } from '@/components/public/lead-story';
import { MostReadList } from '@/components/public/most-read-list';
import { NewsLayout } from '@/components/public/news-layout';
import { RelativeTime } from '@/components/public/relative-time';
import { SectionHeader } from '@/components/public/section-header';
import { SeoHead } from '@/components/public/seo-head';
import { StoryCard } from '@/components/public/story-card';
import { useT } from '@/hooks/use-t';
import PublicLayout from '@/layouts/public-layout';
import type { ArticleCard, BreakingItem, HomeSection, SeoData } from '@/types';

type Props = {
    lead: ArticleCard | null;
    latest: ArticleCard[];
    sections: HomeSection[];
    videos: ArticleCard[];
    breaking: BreakingItem[];
    mostRead: ArticleCard[];
    feed: ArticleCard[];
    seo: SeoData;
};

/* Grids follow the width of the main column (container queries). */
const GRID = 'grid gap-x-6 gap-y-8 @xl:grid-cols-2 @4xl:grid-cols-4';
const CARD_SIZES = '(min-width: 1536px) 260px, (min-width: 640px) 40vw, 100vw';

/** Communiqués: compact rows with a document marker on a gray panel. */
function CommuniquesPanel({ section }: { section: HomeSection }) {
    return (
        <section
            aria-labelledby={`section-${section.key}`}
            className="mt-12 bg-surface-alt px-4 pt-1 pb-5 md:px-6"
        >
            <SectionHeader
                id={`section-${section.key}`}
                title={section.name ?? ''}
                href={section.url}
                className="border-t-0 pt-4"
            />
            <ul className="divide-y divide-rule border-y border-rule bg-surface">
                {section.articles.map((article) => (
                    <li
                        key={article.id}
                        className="group relative flex items-center gap-4 px-4 py-3.5"
                    >
                        <FileText
                            className="size-6 shrink-0 text-umt"
                            aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                            {article.url && (
                                <Link
                                    href={article.url}
                                    className="font-bold text-headline underline-offset-4 group-hover:underline after:absolute after:inset-0"
                                >
                                    {article.title}
                                </Link>
                            )}
                            {article.subtitle && (
                                <p className="line-clamp-1 text-sm text-body">
                                    {article.subtitle}
                                </p>
                            )}
                        </div>
                        <RelativeTime
                            date={article.published_at}
                            className="hidden shrink-0 sm:block"
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
}

function SectionGrid({ section }: { section: HomeSection }) {
    return (
        <section aria-labelledby={`section-${section.key}`} className="mt-12">
            <SectionHeader
                id={`section-${section.key}`}
                title={section.name ?? ''}
                href={section.url}
            />
            <div className={GRID}>
                {section.articles.map((article) => (
                    <StoryCard
                        key={article.id}
                        article={article}
                        showCategory={false}
                        sizes={CARD_SIZES}
                    />
                ))}
            </div>
        </section>
    );
}

/** Dark video panel: one large item + up to three smaller ones. */
function VideoPanel({ articles }: { articles: ArticleCard[] }) {
    const { t } = useT();

    if (articles.length === 0) {
        return null;
    }

    const [first, ...others] = articles;

    return (
        <section
            aria-labelledby="videos-heading"
            className="mt-12 bg-navy px-4 pt-1 pb-8 md:px-6"
        >
            <SectionHeader
                id="videos-heading"
                title={t('home.videos')}
                tone="dark"
                className="border-t-0 pt-5"
            />
            <div className="grid gap-6 @xl:grid-cols-2 @4xl:grid-cols-4">
                <StoryCard
                    article={first}
                    variant="dark"
                    showSummary
                    sizes="(min-width: 1536px) 520px, 100vw"
                    className="@xl:col-span-2"
                />
                {others.map((article) => (
                    <StoryCard
                        key={article.id}
                        article={article}
                        variant="dark"
                        sizes={CARD_SIZES}
                    />
                ))}
            </div>
        </section>
    );
}

/**
 * Homepage (BBC-inspired), three columns on large screens:
 * 70-years banner (right) · main content (center) · latest-news timeline (left).
 */
export default function Home({
    lead,
    latest,
    sections,
    videos,
    breaking,
    mostRead,
    feed,
    seo,
}: Props) {
    const { t } = useT();
    const [featuredSection, ...otherSections] = sections;

    return (
        <PublicLayout>
            <SeoHead seo={seo} />
            <h1 className="sr-only">{t('site.name')}</h1>

            <BreakingTicker items={breaking} />

            <NewsLayout feed={feed}>
                {!lead ? (
                    <div className="py-24 text-center">
                        <p className="text-xl font-bold text-headline">
                            {t('home.emptyTitle')}
                        </p>
                        <p className="mt-2 text-body">{t('home.emptyBody')}</p>
                    </div>
                ) : (
                    <>
                        <LeadStory lead={lead} />

                        {/* On xl+ the latest news live in the side timeline. */}
                        {latest.length > 0 && (
                            <section
                                aria-labelledby="latest-heading"
                                className="mt-12 xl:hidden"
                            >
                                <SectionHeader
                                    id="latest-heading"
                                    title={t('home.latestNews')}
                                />
                                <div className={GRID}>
                                    {latest.map((article) => (
                                        <StoryCard
                                            key={article.id}
                                            article={article}
                                            showSummary
                                            sizes={CARD_SIZES}
                                        />
                                    ))}
                                </div>
                            </section>
                        )}

                        <div className="mt-12 grid gap-10 @4xl:grid-cols-3 @4xl:gap-8">
                            {featuredSection && (
                                <section
                                    aria-labelledby={`section-${featuredSection.key}`}
                                    className="@4xl:col-span-2"
                                >
                                    <SectionHeader
                                        id={`section-${featuredSection.key}`}
                                        title={featuredSection.name ?? ''}
                                        href={featuredSection.url}
                                    />
                                    <div className="grid gap-x-6 gap-y-8 @xl:grid-cols-2">
                                        {featuredSection.articles.map(
                                            (article) => (
                                                <StoryCard
                                                    key={article.id}
                                                    article={article}
                                                    showCategory={false}
                                                    showSummary
                                                    sizes="(min-width: 1536px) 340px, (min-width: 640px) 40vw, 100vw"
                                                />
                                            ),
                                        )}
                                    </div>
                                </section>
                            )}
                            <MostReadList
                                articles={mostRead}
                                className={
                                    featuredSection ? '' : '@4xl:col-span-3'
                                }
                            />
                        </div>

                        {otherSections.map((section) =>
                            section.key === 'communiques' ? (
                                <CommuniquesPanel
                                    key={section.key}
                                    section={section}
                                />
                            ) : (
                                <SectionGrid
                                    key={section.key}
                                    section={section}
                                />
                            ),
                        )}

                        <VideoPanel articles={videos} />
                    </>
                )}
            </NewsLayout>
        </PublicLayout>
    );
}
