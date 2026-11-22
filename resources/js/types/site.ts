export type SocialNetwork = 'facebook' | 'instagram' | 'youtube';

export type SiteInfo = {
    city: string | null;
    country: string | null;
    phone: string | null;
    email: string | null;
    social: Partial<Record<SocialNetwork, string>>;
};
