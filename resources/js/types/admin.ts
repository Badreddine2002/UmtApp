import type { RoleName } from './auth';

export type ContentStatus = 'draft' | 'published' | 'archived';

export type AdminSection = {
    key: string;
    name_ar: string;
    name_fr: string | null;
};

export type ArticleListItem = {
    id: number;
    title: string | null;
    subtitle: string | null;
    locales: ('ar' | 'fr')[];
    status: ContentStatus;
    published_at: string | null;
    updated_at: string | null;
    thumbnail: string | null;
    has_document: boolean;
    has_video: boolean;
    is_featured: boolean;
    is_breaking: boolean;
    /** Public URL when published (Arabic version). */
    public_url: string | null;
    author: string | null;
};

export type ArticleTranslationFields = {
    title: string;
    subtitle: string;
    body: string;
};

export type StoredFile = {
    url: string;
    name: string;
    size: number;
};

export type ArticleFormData = {
    id: number;
    status: ContentStatus;
    video_url: string;
    is_featured: boolean;
    is_breaking: boolean;
    published_at: string | null;
    ar: ArticleTranslationFields;
    fr: ArticleTranslationFields;
    image: StoredFile | null;
    document: StoredFile | null;
};

/** Laravel LengthAwarePaginator serialized to JSON. */
export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export type AdminUserListItem = {
    id: number;
    name: string;
    email: string;
    role: RoleName | null;
    is_active: boolean;
    last_login_at: string | null;
    created_at: string | null;
    is_current: boolean;
};

export type AdminUserFormData = {
    id: number;
    name: string;
    email: string;
    role: RoleName;
    is_active: boolean;
    locale: 'ar' | 'fr';
    is_current: boolean;
};

export type ContactMessageListItem = {
    id: number;
    name: string;
    email: string;
    subject: string;
    excerpt: string;
    is_read: boolean;
    created_at: string | null;
};

export type ContactMessageDetail = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    message: string;
    locale: 'ar' | 'fr';
    created_at: string | null;
};

export type SubscriberItem = {
    id: number;
    email: string;
    locale: 'ar' | 'fr';
    created_at: string | null;
};

export type ActivityItem = {
    id: number;
    log_name: string | null;
    description: string;
    event: string | null;
    subject_type: string | null;
    subject_id: number | null;
    causer: string | null;
    changes: string[];
    created_at: string | null;
};
