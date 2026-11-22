export type NavigationItem = {
    key: string;
    name: string;
    url: string;
};

export type ArticleImage = {
    thumb: string;
    card: string;
    large: string;
};

export type ArticleCard = {
    id: number;
    title: string | null;
    subtitle: string | null;
    url: string | null;
    image: ArticleImage | null;
    category: { key: string; name: string | null; url: string };
    published_at: string | null;
    has_video: boolean;
    has_document: boolean;
};

export type ArticleFull = ArticleCard & {
    paragraphs: string[];
    reading_time: number;
    video_embed_url: string | null;
    document: {
        url: string;
        name: string;
        size: number;
        extension: string;
    } | null;
    author: string | null;
    updated_at: string | null;
};

export type BreakingItem = {
    id: number;
    title: string | null;
    url: string | null;
};

export type HomeSection = {
    key: string;
    name: string | null;
    url: string;
    articles: ArticleCard[];
};

export type SeoData = {
    title: string;
    description: string;
    canonical: string;
    alternates: Partial<Record<'ar' | 'fr', string>>;
    image: string;
    type: 'website' | 'article';
    published_at: string | null;
};
