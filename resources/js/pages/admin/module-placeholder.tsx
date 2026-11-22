import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Construction } from 'lucide-react';
import { findAdminModule } from '@/components/admin/admin-modules';
import { Button } from '@/components/ui/button';
import { useT } from '@/hooks/use-t';
import AdminLayout from '@/layouts/admin-layout';
import { dashboard } from '@/routes/admin';

type Props = {
    /** Module key from the route, e.g. "articles", "media-library". */
    module: string;
};

/**
 * Temporary page shown for admin modules until they are built (phase 4).
 */
export default function ModulePlaceholder({ module }: Props) {
    const { t } = useT();
    const definition = findAdminModule(module);
    const title = definition ? t(definition.label) : module;
    const Icon = definition?.icon ?? Construction;

    return (
        <AdminLayout
            breadcrumbs={[
                { title: t('admin.dashboard'), href: dashboard() },
                { title, href: definition?.href() ?? dashboard() },
            ]}
        >
            <Head title={title} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <h1 className="flex items-center gap-3 text-2xl font-bold text-headline">
                    <span className="grid size-10 place-items-center rounded-md bg-brand-soft text-umt">
                        <Icon className="size-5" aria-hidden="true" />
                    </span>
                    {title}
                </h1>

                <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-border px-6 py-16 text-center">
                    <Construction
                        className="size-10 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <div className="max-w-md space-y-1.5">
                        <p className="font-semibold text-headline">
                            {t('admin.placeholderTitle')}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {t('admin.placeholderBody')}
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href={dashboard()}>
                            <ArrowLeft
                                className="rtl:rotate-180"
                                aria-hidden="true"
                            />
                            {t('admin.backToDashboard')}
                        </Link>
                    </Button>
                </div>
            </div>
        </AdminLayout>
    );
}
