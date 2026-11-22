<?php

namespace App\Enums;

/**
 * Every permission used in the application.
 *
 * Naming convention: "<resource>.<action>".
 * The super_admin role receives every permission (and is also allowed
 * everything through Gate::before); the publication_admin role receives
 * the subset returned by forPublicationAdmin().
 */
enum Permission: string
{
    // General
    case AccessAdmin = 'admin.access';
    case ViewDashboard = 'dashboard.view';

    // Publications (one block per content type)
    case ArticlesView = 'articles.view';
    case ArticlesCreate = 'articles.create';
    case ArticlesUpdate = 'articles.update';
    case ArticlesPublish = 'articles.publish';
    case ArticlesDelete = 'articles.delete';
    case ArticlesRestore = 'articles.restore';
    case ArticlesForceDelete = 'articles.force_delete';

    case EventsView = 'events.view';
    case EventsCreate = 'events.create';
    case EventsUpdate = 'events.update';
    case EventsPublish = 'events.publish';
    case EventsDelete = 'events.delete';
    case EventsRestore = 'events.restore';
    case EventsForceDelete = 'events.force_delete';

    case CommuniquesView = 'communiques.view';
    case CommuniquesCreate = 'communiques.create';
    case CommuniquesUpdate = 'communiques.update';
    case CommuniquesPublish = 'communiques.publish';
    case CommuniquesDelete = 'communiques.delete';
    case CommuniquesRestore = 'communiques.restore';
    case CommuniquesForceDelete = 'communiques.force_delete';

    case MediaView = 'media.view';
    case MediaCreate = 'media.create';
    case MediaUpdate = 'media.update';
    case MediaPublish = 'media.publish';
    case MediaDelete = 'media.delete';
    case MediaRestore = 'media.restore';
    case MediaForceDelete = 'media.force_delete';

    case PartnersView = 'partners.view';
    case PartnersCreate = 'partners.create';
    case PartnersUpdate = 'partners.update';
    case PartnersPublish = 'partners.publish';
    case PartnersDelete = 'partners.delete';
    case PartnersRestore = 'partners.restore';
    case PartnersForceDelete = 'partners.force_delete';

    // Taxonomies
    case TagsManage = 'tags.manage';
    case TaxonomiesManage = 'taxonomies.manage'; // categories, regions, federations

    // Media library (uploaded files)
    case MediaLibraryManage = 'media_library.manage';

    // Administration (super_admin only)
    case UsersManage = 'users.manage';
    case RolesManage = 'roles.manage';
    case SettingsManage = 'settings.manage';
    case ActivityLogView = 'activity_log.view';
    case MessagesManage = 'messages.manage';
    case SubscribersManage = 'subscribers.manage';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * Permissions granted to publication admins: everything about publications
     * except permanent deletion, plus tags and the media library.
     *
     * @return list<string>
     */
    public static function forPublicationAdmin(): array
    {
        $excluded = [
            self::TaxonomiesManage,
            self::UsersManage,
            self::RolesManage,
            self::SettingsManage,
            self::ActivityLogView,
            self::MessagesManage,
            self::SubscribersManage,
        ];

        return array_values(array_map(
            fn (self $permission) => $permission->value,
            array_filter(
                self::cases(),
                fn (self $permission) => ! in_array($permission, $excluded, true)
                    && ! str_ends_with($permission->value, '.force_delete'),
            ),
        ));
    }
}
