import type { Locale } from '@/i18n';
import type { Auth } from '@/types/auth';
import type { LocaleOption } from '@/types/locale';
import type { NavigationItem } from '@/types/public';
import type { SiteInfo } from '@/types/site';

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            locale: Locale;
            dir: 'rtl' | 'ltr';
            locales: LocaleOption[];
            localeUrls: Record<Locale, string>;
            timezone: string;
            site: SiteInfo;
            navigation: NavigationItem[];
            auth: Auth;
            flash: {
                success: string | null;
                error: string | null;
                newsletter: string | null;
            };
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
