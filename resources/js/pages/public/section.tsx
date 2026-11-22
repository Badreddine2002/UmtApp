import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Network } from 'lucide-react';
import { MostReadList } from '@/components/public/most-read-list';
import { NewsLayout } from '@/components/public/news-layout';
import { RelativeTime } from '@/components/public/relative-time';
import { SeoHead } from '@/components/public/seo-head';
import { StoryCard } from '@/components/public/story-card';
import { StoryImage } from '@/components/public/story-image';
import { useT } from '@/hooks/use-t';
import PublicLayout from '@/layouts/public-layout';
import type { ArticleCard, Paginated, SeoData } from '@/types';

type Props = {
    section: {
        key: string;
        name: string;
        url: string;
        accepts_posts: boolean;
    };
    articles: Paginated<ArticleCard> | null;
    mostRead: ArticleCard[];
    feed: ArticleCard[];
    seo: SeoData;
};

/**
 * Section page (three columns like the homepage): title band, the latest
 * post large (first page), then a grid, pagination and "most read".
 */
export default function SectionPage({
    section,
    articles,
    mostRead,
    feed,
    seo,
}: Props) {
    const { t } = useT();
    const items = articles?.data ?? [];
    const isFirstPage = (articles?.current_page ?? 1) === 1;
    const [first, ...rest] = isFirstPage ? items : [null, ...items];

    return (
        <PublicLayout>
            <SeoHead seo={seo} />

            <div className="border-b border-rule bg-surface-alt">
                <div className="wide-container py-6 md:py-8">
                    <h1 className="border-s-4 border-brand ps-4 text-3xl font-extrabold text-headline md:text-4xl">
                        {section.name}
                    </h1>
                </div>
            </div>

            {!section.accepts_posts ? (
                <div className="wide-container flex flex-col items-center gap-3 py-24 text-center">
                    <Network className="size-12 text-umt" aria-hidden="true" />
                    <p className="text-xl font-bold text-headline">
                        {t('section.comingSoonTitle')}
                    </p>
                    <p className="max-w-md text-body">
                        {t('section.comingSoonBody')}
                    </p>
                </div>
            ) : (
                <NewsLayout feed={feed}>
                    <div>
                        {items.length === 0 && (
                            <p className="py-16 text-center text-body">
                                {t('section.empty')}
                            </p>
                        )}

                        {first && (
                            <article className="group relative mb-10 grid gap-5 border-b border-rule pb-10 @2xl:grid-cols-12">
                                <StoryImage
                                    image={first.image}
                                    sizes="(min-width: 1024px) 560px, 100vw"
                                    priority
                                    large
                                    showPlay={first.has_video}
                                    className="@2xl:col-span-7"
                                />
                                <div className="flex flex-col gap-3 @2xl:col-span-5">
                                    <h2 className="text-2xl leading-tight font-extrabold text-balance text-headline md:text-3xl">
                                        {first.url ? (
                                            <Link
                                                href={first.url}
                                                className="underline-offset-[6px] group-hover:underline after:absolute after:inset-0"
                                            >
                                                {first.title}
                                            </Link>
                                        ) : (
                                            first.title
                                        )}
                                    </h2>
                                    {first.subtitle && (
                                        <p className="text-[17px] leading-relaxed text-body">
                                            {first.subtitle}
                                        </p>
                                    )}
                                    <RelativeTime date={first.published_at} />
                                </div>
                            </article>
                        )}

                        {rest.length > 0 && (
                            <div className="grid gap-x-6 gap-y-8 @xl:grid-cols-2 @4xl:grid-cols-3">
                                {rest.map(
                                    (article) =>
                                        article && (
                                            <StoryCard
                                                key={article.id}
                                                article={article}
                                                showCategory={false}
                                                showSummary
                                                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                                            />
                                        ),
                                )}
                            </div>
                        )}

                        {articles && articles.last_page > 1 && (
                            <nav
                                aria-label={t('section.page', {
                                    current: articles.current_page,
                                    total: articles.last_page,
                                })}
                                className="mt-10 flex items-center justify-between border-t border-rule pt-5 text-sm font-semibold"
                            >
                                {articles.prev_page_url ? (
                                    <Link
                                        href={articles.prev_page_url}
                                        className="inline-flex items-center gap-1.5 text-brand-ink hover:underline"
                                    >
                                        <ArrowLeft
                                            className="size-4 rtl:rotate-180"
                                            aria-hidden="true"
                                        />
                                        {t('section.previous')}
                                    </Link>
                                ) : (
                                    <span />
                                )}
                                <span className="text-meta">
                                    {t('section.page', {
                                        current: articles.current_page,
                                        total: articles.last_page,
                                    })}
                                </span>
                                {articles.next_page_url ? (
                                    <Link
                                        href={articles.next_page_url}
                                        className="inline-flex items-center gap-1.5 text-brand-ink hover:underline"
                                    >
                                        {t('section.next')}
                                        <ArrowRight
                                            className="size-4 rtl:rotate-180"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                ) : (
                                    <span />
                                )}
                            </nav>
                        )}

                        <MostReadList
                            articles={mostRead}
                            className="mt-12 [&_li]:border-b [&_li]:border-rule [&_ol]:grid [&_ol]:gap-x-8 [&_ol]:divide-y-0 @2xl:[&_ol]:grid-cols-2"
                        />
                    </div>
                </NewsLayout>
            )}
        </PublicLayout>
    );
}
