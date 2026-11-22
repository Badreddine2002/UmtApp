import type { LucideProps } from 'lucide-react';
import { createElement } from 'react';
import { sectionIcon } from '@/components/admin/admin-modules';

/** Icon of a site section (news, activities…), by section key. */
export function SectionIcon({
    sectionKey,
    ...props
}: LucideProps & { sectionKey: string }) {
    return createElement(sectionIcon(sectionKey), props);
}
