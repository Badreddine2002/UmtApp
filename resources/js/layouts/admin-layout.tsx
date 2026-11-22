import { DirectionProvider } from '@radix-ui/react-direction';
import { AdminHeader } from '@/components/admin/admin-header';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { FlashToaster } from '@/components/admin/flash-toaster';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { useDocumentDirection } from '@/hooks/use-document-direction';
import { useLocale } from '@/hooks/use-locale';
import type { AppLayoutProps } from '@/types';

/**
 * Shell of every admin page: collapsible sidebar (on the start side),
 * header with breadcrumbs + language switch, then the page content.
 */
export default function AdminLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    const { dir } = useLocale();
    useDocumentDirection();

    return (
        <DirectionProvider dir={dir}>
            <AppShell variant="sidebar">
                <AdminSidebar />
                <AppContent variant="sidebar" className="overflow-x-hidden">
                    <AdminHeader breadcrumbs={breadcrumbs} />
                    {children}
                </AppContent>
            </AppShell>
            <FlashToaster />
        </DirectionProvider>
    );
}
