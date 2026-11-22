import { router } from '@inertiajs/react';
import { Search, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useT } from '@/hooks/use-t';

type Props = {
    /** Page URL without query string. */
    url: string;
    value: string;
};

/** Search field that reloads the list with ?search=… */
export function SearchBox({ url, value }: Props) {
    const { t } = useT();
    const [search, setSearch] = useState(value);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        router.get(url, search.trim() ? { search: search.trim() } : {}, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <form onSubmit={submit} role="search" className="flex max-w-md gap-2">
            <div className="relative flex-1">
                <Search
                    className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                />
                <Input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t('admin.list.search')}
                    aria-label={t('admin.list.search')}
                    className="ps-9"
                />
            </div>
            <Button type="submit" variant="outline">
                {t('admin.list.searchButton')}
            </Button>
            {value && (
                <Button
                    type="button"
                    variant="ghost"
                    onClick={() => router.get(url, {}, { replace: true })}
                >
                    <X aria-hidden="true" />
                    {t('admin.list.clear')}
                </Button>
            )}
        </form>
    );
}
