import { Link } from '@inertiajs/react';
import { Clock, Download, FileText } from 'lucide-react';
import { MostReadList } from '@/components/public/most-read-list';
import { SeoHead } from '@/components/public/seo-head';
import { ShareButtons } from '@/components/public/share-buttons';
import { StoryCard } from '@/components/public/story-card';
import { StoryImage } from '@/components/public/story-image';
import { useLocale } from '@/hooks/use-locale';
import { useT } from '@/hooks/use-t';
import PublicLayout from '@/layouts/public-layout';
import { formatDateTime } from '@/lib/dates';
import type { ArticleCard, ArticleFull, SeoData } from '@/types';

type Props = {
    article: ArticleFull;
    related: ArticleCard[];
    mostRead: ArticleCard[];
    seo: SeoData;
};

const formatSize = (bytes: number): string =>
    bytes >= 1024 * 1024
        ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
        : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/**
 * Article page: narrow reading column (~680px), large headline, meta line,
 * cover image, body, video, attached document, share, related & most read.
 */
export default function ArticlePage({
    article,
    related,
    mostRead,
    seo,
}: Props) {
    const { t } = useT();
    const { regional, isRtl } = useLocale();

    return (
        <PublicLayout>
            <SeoHead seo={seo} />

            <article className="pt-6 pb-4 md:pt-10">
                <header className="site-container">
                    <div className="mx-auto max-w-article">
                        <Link
                            href={article.category.url}
                            className="text-sm font-bold text-brand-ink hover:underline"
                        >
                            {article.category.name}
                        </Link>
                        <h1 className="mt-3 text-[1.9rem] leading-tight font-extrabold text-balance text-headline md:text-[2.6rem]">
                            {article.title}
                        </h1>
                        {article.subtitle && (
                            <p className="mt-4 text-lg leading-relaxed text-body md:text-xl">
                                {article.subtitle}
                            </p>
                        )}

                        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-rule pt-4 text-sm text-meta">
                            {article.author && (
                                <span className="font-semibold text-headline">
                                    {t('article.by', { name: article.author })}
                                </span>
                            )}
                            {article.published_at && (
                                <time
                                    dateTime={article.published_at}
                                    suppressHydrationWarning
                                >
                                    {formatDateTime(
                                        article.published_at,
                                        regional,
                                    )}
                                </time>
                            )}
                            <span className="inline-flex items-center gap-1">
                                <Clock
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                                {t('article.readingTime', {
                                    minutes: article.reading_time,
                                })}
                            </span>
                        </div>
                    </div>
                </header>

                {article.image && (
                    <figure className="site-container mt-6">
                        <StoryImage
                            image={article.image}
                            sizes="(min-width: 1024px) 960px, 100vw"
                            priority
                            large
                            className="mx-auto max-w-[60rem]"
                        />
                    </figure>
                )}

                <div className="site-container">
                    <div className="mx-auto mt-8 max-w-article">
                        <div
                            className={
                                isRtl
                                    ? 'space-y-6 text-[19px] leading-[1.95] text-body'
                                    : 'space-y-6 text-[18px] leading-[1.75] text-body'
                            }
                        >
                            {article.paragraphs.map((paragraph, index) => (
                                <p key={index}>{paragraph}</p>
                            ))}
                        </div>

                        {article.video_embed_url && (
                            <div className="mt-8">
                                <div className="relative aspect-video bg-navy">
                                    <iframe
                                        src={article.video_embed_url}
                                        title={`${t('article.video')}: ${article.title ?? ''}`}
                                        loading="lazy"
                                        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                                        allowFullScreen
                                        referrerPolicy="strict-origin-when-cross-origin"
                                        className="absolute inset-0 h-full w-full"
                                    />
                                </div>
                            </div>
                        )}

                        {article.document && (
                            <div className="mt-8 flex items-center gap-4 border border-rule bg-surface-alt p-4">
                                <FileText
                                    className="size-10 shrink-0 text-umt"
                                    aria-hidden="true"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold text-meta">
                                        {t('article.attachment')} ·{' '}
                                        {article.document.extension} ·{' '}
                                        {formatSize(article.document.size)}
                                    </p>
                                    <p className="truncate font-bold text-headline">
                                        {article.document.name}
                                    </p>
                                </div>
                                <a
                                    href={article.document.url}
                                    download
                                    className="inline-flex shrink-0 items-center gap-2 bg-brand-ink px-4 py-2.5 text-sm font-bold text-white hover:bg-umt"
                                >
                                    <Download
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    {t('article.download')}
                                </a>
                            </div>
                        )}

                        <ShareButtons
                            url={seo.canonical}
                            title={article.title ?? ''}
                            className="mt-10 border-t border-rule pt-5"
                        />
                    </div>
                </div>
            </article>

            <div className="site-container mt-10 grid gap-10 lg:grid-cols-12 lg:gap-8">
                {related.length > 0 && (
                    <section
                        aria-labelledby="related-heading"
                        className="lg:col-span-8"
                    >
                        <h2
                            id="related-heading"
                            className="mb-5 border-t border-rule pt-3 text-xl font-extrabold text-headline md:text-2xl"
                        >
                            {t('article.related')}
                        </h2>
                        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
                            {related.map((item) => (
                                <StoryCard
                                    key={item.id}
                                    article={item}
                                    showCategory={false}
                                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                />
                            ))}
                        </div>
                    </section>
                )}
                <MostReadList
                    articles={mostRead.filter((item) => item.id !== article.id)}
                    className={
                        related.length > 0 ? 'lg:col-span-4' : 'lg:col-span-12'
                    }
                />
            </div>
        </PublicLayout>
    );
}
