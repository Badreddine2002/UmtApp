import { usePage } from '@inertiajs/react';
import { Globe } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useLocale } from '@/hooks/use-locale';
import { useT } from '@/hooks/use-t';
import { switchMethod } from '@/routes/locale';
import type { BreadcrumbItem } from '@/types';

export function AdminHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItem[];
}) {
    const { locale, locales } = useLocale();
    const { t } = useT();
    const { auth } = usePage().props;
    const others = locales.filter((item) => item.code !== locale);

    return (
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-sidebar-border/50 px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ms-1 rtl:rotate-180" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            {auth.user && (
                <nav
                    aria-label={t('header.language')}
                    className="flex items-center gap-1 text-sm"
                >
                    <Globe
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                    />
                    {others.map((item) => (
                        <a
                            key={item.code}
                            href={switchMethod(item.code).url}
                            hrefLang={item.code}
                            lang={item.code}
                            className="rounded px-1.5 py-1 font-medium text-primary hover:bg-accent"
                        >
                            {item.name}
                        </a>
                    ))}
                </nav>
            )}
        </header>
    );
}
