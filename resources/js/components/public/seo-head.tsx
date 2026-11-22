import { Head } from '@inertiajs/react';
import { useLocale } from '@/hooks/use-locale';
import type { SeoData } from '@/types';

/**
 * Title, description, canonical, hreflang alternates, Open Graph and
 * Twitter card. Rendered server-side (SSR) so crawlers and social networks
 * see them.
 */
export function SeoHead({ seo }: { seo: SeoData }) {
    const { locale } = useLocale();

    return (
        <Head title={seo.title}>
            <meta
                head-key="description"
                name="description"
                content={seo.description}
            />
            <link head-key="canonical" rel="canonical" href={seo.canonical} />

            {Object.entries(seo.alternates).map(([code, href]) => (
                <link
                    key={code}
                    head-key={`alternate-${code}`}
                    rel="alternate"
                    hrefLang={code}
                    href={href}
                />
            ))}
            {seo.alternates.ar && (
                <link
                    head-key="alternate-default"
                    rel="alternate"
                    hrefLang="x-default"
                    href={seo.alternates.ar}
                />
            )}

            <meta head-key="og:type" property="og:type" content={seo.type} />
            <meta head-key="og:title" property="og:title" content={seo.title} />
            <meta
                head-key="og:description"
                property="og:description"
                content={seo.description}
            />
            <meta head-key="og:url" property="og:url" content={seo.canonical} />
            <meta head-key="og:image" property="og:image" content={seo.image} />
            <meta
                head-key="og:locale"
                property="og:locale"
                content={locale === 'ar' ? 'ar_MA' : 'fr_MA'}
            />
            {seo.published_at && (
                <meta
                    head-key="article:published_time"
                    property="article:published_time"
                    content={seo.published_at}
                />
            )}

            <meta
                head-key="twitter:card"
                name="twitter:card"
                content="summary_large_image"
            />
            <meta
                head-key="twitter:title"
                name="twitter:title"
                content={seo.title}
            />
            <meta
                head-key="twitter:description"
                name="twitter:description"
                content={seo.description}
            />
            <meta
                head-key="twitter:image"
                name="twitter:image"
                content={seo.image}
            />
        </Head>
    );
}
