import { useEffect, useState } from 'react';

/**
 * True once the page has scrolled past `threshold` pixels (SSR-safe: false on
 * the server and on first client render).
 */
export function useScrolled(threshold = 64): boolean {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const update = () => setScrolled(window.scrollY > threshold);

        update();
        window.addEventListener('scroll', update, { passive: true });

        return () => window.removeEventListener('scroll', update);
    }, [threshold]);

    return scrolled;
}
