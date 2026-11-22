import type { LucideIcon } from 'lucide-react';
import {
    BookOpen,
    CalendarDays,
    GraduationCap,
    Handshake,
    History,
    House,
    Inbox,
    LayoutGrid,
    MailPlus,
    Megaphone,
    MessageSquareQuote,
    MessagesSquare,
    Network,
    Newspaper,
    Settings,
    Users,
    UsersRound,
    Venus,
    Flag,
} from 'lucide-react';
import { publicNavItems } from '@/components/public/nav-items';
import type { TranslationKey } from '@/i18n';
import admin from '@/routes/admin';
import type { PermissionName } from '@/types';
import type { RouteDefinition } from '@/wayfinder';

export type AdminModuleGroup = 'overview' | 'sections' | 'administration';

export type AdminModule = {
    /** Key sent by the server for placeholder pages / section key. */
    key: string;
    label: TranslationKey;
    icon: LucideIcon;
    permission: PermissionName;
    group: AdminModuleGroup;
    href: () => RouteDefinition<'get'>;
};

/** One icon per site section (same keys as the public navigation). */
const sectionIcons: Record<string, LucideIcon> = {
    home: House,
    news: Newspaper,
    activities: CalendarDays,
    communiques: Megaphone,
    struggles: Flag,
    'social-dialogue': MessagesSquare,
    training: GraduationCap,
    women: Venus,
    youth: UsersRound,
    opinion: MessageSquareQuote,
    partnerships: Handshake,
    structures: Network,
};

/**
 * The 11 site sections, in the same order as the public navbar. Each one
 * opens its posts list (title, subtitle, image, document, video, text),
 * except "هياكل" which is a dedicated module.
 */
const sectionModules: AdminModule[] = publicNavItems.map((item) => ({
    key: item.key,
    label: item.label,
    icon: sectionIcons[item.key] ?? BookOpen,
    permission: 'articles.view',
    group: 'sections',
    href:
        item.key === 'structures'
            ? admin.structures.index
            : () => admin.sections.articles.index(item.key),
}));

/**
 * Single source of truth for the admin sidebar. Permissions mirror
 * routes/admin.php; the server enforces them, the UI only hides links.
 */
export const adminModules: AdminModule[] = [
    {
        key: 'dashboard',
        label: 'admin.dashboard',
        icon: LayoutGrid,
        permission: 'dashboard.view',
        group: 'overview',
        href: admin.dashboard,
    },

    ...sectionModules,

    {
        key: 'users',
        label: 'admin.modules.users',
        icon: Users,
        permission: 'users.manage',
        group: 'administration',
        href: admin.users.index,
    },
    {
        key: 'messages',
        label: 'admin.modules.messages',
        icon: Inbox,
        permission: 'messages.manage',
        group: 'administration',
        href: admin.messages.index,
    },
    {
        key: 'subscribers',
        label: 'admin.modules.subscribers',
        icon: MailPlus,
        permission: 'subscribers.manage',
        group: 'administration',
        href: admin.subscribers.index,
    },
    {
        key: 'site-settings',
        label: 'admin.modules.siteSettings',
        icon: Settings,
        permission: 'settings.manage',
        group: 'administration',
        href: admin.siteSettings.edit,
    },
    {
        key: 'activity-log',
        label: 'admin.modules.activityLog',
        icon: History,
        permission: 'activity_log.view',
        group: 'administration',
        href: admin.activityLog.index,
    },
];

export const adminModuleGroups: {
    key: AdminModuleGroup;
    label: TranslationKey;
}[] = [
    { key: 'overview', label: 'admin.groups.overview' },
    { key: 'sections', label: 'admin.groups.sections' },
    { key: 'administration', label: 'admin.groups.administration' },
];

export const findAdminModule = (key: string): AdminModule | undefined =>
    adminModules.find((module) => module.key === key);

export const sectionIcon = (key: string): LucideIcon =>
    sectionIcons[key] ?? BookOpen;
