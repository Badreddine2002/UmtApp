import type { SVGProps } from 'react';
import type { SocialNetwork } from '@/types';

type IconProps = SVGProps<SVGSVGElement>;

/* Minimal, generic social glyphs (24×24 viewBox, currentColor). */
const paths: Record<SocialNetwork, string> = {
    facebook:
        'M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4a21 21 0 0 0-2.3-.1c-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z',
    youtube:
        'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z',
    instagram:
        'M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm5.9-7.8a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21 8.3c-.1-1.5-.4-2.8-1.5-3.8S17.2 3.1 15.7 3H8.3C6.8 3.1 5.5 3.4 4.5 4.5S3.1 6.8 3 8.3v7.4c.1 1.5.4 2.8 1.5 3.8s2.3 1.4 3.8 1.5h7.4c1.5-.1 2.8-.4 3.8-1.5s1.4-2.3 1.5-3.8V8.3zM19.3 17.5a2.9 2.9 0 0 1-1.7 1.7c-1.2.5-3.9.4-5.6.4s-4.4.1-5.6-.4a2.9 2.9 0 0 1-1.7-1.7c-.5-1.2-.4-3.9-.4-5.5s-.1-4.4.4-5.5a2.9 2.9 0 0 1 1.7-1.7c1.2-.5 3.9-.4 5.6-.4s4.4-.1 5.6.4a2.9 2.9 0 0 1 1.7 1.7c.5 1.2.4 3.9.4 5.5s.1 4.4-.4 5.5z',
};

export const socialLabels: Record<SocialNetwork, string> = {
    facebook: 'Facebook',
    youtube: 'YouTube',
    instagram: 'Instagram',
};

export function SocialIcon({
    network,
    ...props
}: IconProps & { network: SocialNetwork }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            {...props}
        >
            <path d={paths[network]} />
        </svg>
    );
}
