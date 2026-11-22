<?php

namespace App\Enums;

enum RoleName: string
{
    /** Main administrator: full control over the platform. */
    case SuperAdmin = 'super_admin';

    /** Secondary administrators: manage publications only. */
    case PublicationAdmin = 'publication_admin';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public function label(): string
    {
        return __('admin.roles.'.$this->value);
    }
}
