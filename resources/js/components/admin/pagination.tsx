import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useT } from '@/hooks/use-t';
import type { Paginated } from '@/types';

/** Previous / next links for a Laravel paginator (hidden on a single page). */
export function Pagination<T>({ page }: { page: Paginated<T> }) {
    const { t } = useT();

    if (page.last_page <= 1) {
        return null;
    }

    const links = [
        { url: page.prev_page_url, label: t('admin.posts.previous') },
        { url: page.next_page_url, label: t('admin.posts.next') },
    ];

    return (
        <nav className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
                {page.from}–{page.to} / {page.total}
            </span>
            <div className="flex gap-2">
                {links.map(({ url, label }) =>
                    url ? (
                        <Button key={label} variant="outline" size="sm" asChild>
                            <Link href={url} preserveScroll>
                                {label}
                            </Link>
                        </Button>
                    ) : (
                        <Button
                            key={label}
                            variant="outline"
                            size="sm"
                            disabled
                        >
                            {label}
                        </Button>
                    ),
                )}
            </div>
        </nav>
    );
}
