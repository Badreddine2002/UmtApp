import { Link } from '@inertiajs/react';
import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';
import type { ArticleCard } from '@/types';

type Props = {
    articles: ArticleCard[];
    className?: string;
};

/**
 * "الأكثر قراءة": numbered list 1–10 with large light-gray numerals.
 */
export function MostReadList({ articles, className }: Props) {
    const { t } = useT();

    if (articles.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby="most-read-heading" className={className}>
            <h2
                id="most-read-heading"
                className="mb-2 border-t border-rule pt-3 text-xl font-extrabold text-headline md:text-2xl"
            >
                {t('home.mostRead')}
            </h2>
            <ol className="divide-y divide-rule">
                {articles.map((article, index) => (
                    <li
                        key={article.id}
                        className="group relative flex items-start gap-4 py-3"
                    >
                        <span
                            aria-hidden="true"
                            className={cn(
                                'w-9 shrink-0 font-latin text-4xl leading-none font-extrabold text-[#c9c9cd]',
                            )}
                        >
                            {index + 1}
                        </span>
                        <div className="min-w-0">
                            {article.url ? (
                                <Link
                                    href={article.url}
                                    className="leading-snug font-bold text-headline underline-offset-4 group-hover:underline after:absolute after:inset-0"
                                >
                                    {article.title}
                                </Link>
                            ) : (
                                <span className="font-bold">
                                    {article.title}
                                </span>
                            )}
                            {article.category.name && (
                                <p className="mt-0.5 text-[13px] text-meta">
                                    {article.category.name}
                                </p>
                            )}
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    );
}
