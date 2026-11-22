import { Link } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import {
    adminModuleGroups,
    adminModules,
} from '@/components/admin/admin-modules';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { SiteLogo } from '@/components/public/site-logo';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useLocale } from '@/hooks/use-locale';
import { usePermissions } from '@/hooks/use-permissions';
import { useT } from '@/hooks/use-t';
import { home } from '@/routes';
import { dashboard } from '@/routes/admin';
import type { NavItem } from '@/types';

/**
 * Admin navigation, grouped (content, organisation, files, administration).
 * Each module is shown only if the user has its permission; empty groups
 * are hidden (a publication admin never sees "Administration").
 */
export function AdminSidebar() {
    const { t, locale } = useT();
    const { isRtl } = useLocale();
    const { can } = usePermissions();

    const groups = adminModuleGroups
        .map((group) => ({
            label: t(group.label),
            items: adminModules
                .filter(
                    (module) =>
                        module.group === group.key && can(module.permission),
                )
                .map((module): NavItem => ({
                    title: t(module.label),
                    href: module.href(),
                    icon: module.icon,
                    exact: module.key === 'dashboard',
                })),
        }))
        .filter((group) => group.items.length > 0);

    const footerNavItems: NavItem[] = [
        {
            title: t('common.viewSite'),
            href: home(locale),
            icon: ExternalLink,
        },
    ];

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            side={isRtl ? 'right' : 'left'}
        >
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="hover:bg-transparent"
                        >
                            <Link
                                href={dashboard()}
                                prefetch
                                aria-label={t('admin.dashboard')}
                            >
                                <SiteLogo
                                    tone="dark"
                                    size={32}
                                    className="[&>span:last-child]:text-sm"
                                />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {groups.map((group) => (
                    <NavMain
                        key={group.label}
                        items={group.items}
                        label={group.label}
                    />
                ))}
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
