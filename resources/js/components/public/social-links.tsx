import { usePage } from '@inertiajs/react';
import { SocialIcon, socialLabels } from '@/components/public/social-icons';
import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';
import type { SocialNetwork } from '@/types';

type Props = {
    className?: string;
    iconClassName?: string;
};

export function SocialLinks({ className, iconClassName }: Props) {
    const { site } = usePage().props;
    const { t } = useT();
    const entries = Object.entries(site.social) as [SocialNetwork, string][];

    if (entries.length === 0) {
        return null;
    }

    return (
        <ul
            className={cn('flex items-center gap-1', className)}
            aria-label={t('a11y.socialLinks')}
        >
            {entries.map(([network, url]) => (
                <li key={network}>
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="grid size-9 place-items-center text-current opacity-85 transition hover:opacity-100 focus-visible:opacity-100"
                    >
                        <SocialIcon
                            network={network}
                            className={cn('size-[18px]', iconClassName)}
                        />
                        <span className="sr-only">{socialLabels[network]}</span>
                    </a>
                </li>
            ))}
        </ul>
    );
}
