import { Check, Link2 } from 'lucide-react';
import { useState } from 'react';
import { SocialIcon } from '@/components/public/social-icons';
import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';

type Props = {
    url: string;
    title: string;
    className?: string;
};

const X_PATH =
    'M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z';

const WHATSAPP_PATH =
    'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3a2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1 2.7 11.6 11.6 0 0 0 4.5 3.9c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z';

const buttonClass =
    'grid size-10 place-items-center border border-rule text-headline transition-colors hover:border-brand-ink hover:bg-brand-ink hover:text-white';

/**
 * Share on Facebook, X, WhatsApp + copy link. Plain links (no third-party
 * scripts or trackers loaded).
 */
export function ShareButtons({ url, title, className }: Props) {
    const { t } = useT();
    const [copied, setCopied] = useState(false);
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);

    const networks = [
        {
            name: 'Facebook',
            href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
            icon: <SocialIcon network="facebook" className="size-[18px]" />,
        },
        {
            name: 'X',
            href: `https://x.com/intent/post?url=${encodedUrl}&text=${encodedTitle}`,
            icon: (
                <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="size-4"
                >
                    <path d={X_PATH} />
                </svg>
            ),
        },
        {
            name: 'WhatsApp',
            href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
            icon: (
                <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="size-[18px]"
                >
                    <path d={WHATSAPP_PATH} />
                </svg>
            ),
        },
    ];

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2500);
        } catch {
            window.prompt(t('article.copyLink'), url);
        }
    };

    return (
        <div className={cn('flex items-center gap-2', className)}>
            <span className="me-1 text-sm font-semibold text-meta">
                {t('article.share')}
            </span>
            {networks.map((network) => (
                <a
                    key={network.name}
                    href={network.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass}
                >
                    {network.icon}
                    <span className="sr-only">
                        {t('article.shareOn', { network: network.name })}
                    </span>
                </a>
            ))}
            <button type="button" onClick={copyLink} className={buttonClass}>
                {copied ? (
                    <Check className="size-[18px]" aria-hidden="true" />
                ) : (
                    <Link2 className="size-[18px]" aria-hidden="true" />
                )}
                <span className="sr-only">{t('article.copyLink')}</span>
            </button>
            <span role="status" className="text-xs text-meta">
                {copied ? t('article.linkCopied') : ''}
            </span>
        </div>
    );
}
