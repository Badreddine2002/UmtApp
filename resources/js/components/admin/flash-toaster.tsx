import { usePage } from '@inertiajs/react';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';

/**
 * Displays session flash messages (`->with('success', ...)`) for 5 seconds.
 * Announced to screen readers through role="status" / role="alert".
 */
export function FlashToaster() {
    const { flash } = usePage().props;
    const { t } = useT();
    // Each visit receives a new `flash` object: remember which one was dismissed.
    const [dismissed, setDismissed] = useState<typeof flash | null>(null);
    const message = flash.error ?? flash.success;
    const isError = Boolean(flash.error);

    useEffect(() => {
        if (!message) {
            return;
        }

        const timer = window.setTimeout(() => setDismissed(flash), 5000);

        return () => window.clearTimeout(timer);
    }, [message, flash]);

    if (!message || dismissed === flash) {
        return null;
    }

    const Icon = isError ? CircleAlert : CircleCheck;

    return (
        <div
            role={isError ? 'alert' : 'status'}
            className={cn(
                'fixed start-4 bottom-4 z-50 flex max-w-sm items-start gap-3 rounded-md border bg-background px-4 py-3 text-sm shadow-lg',
                isError ? 'border-destructive/40' : 'border-brand/40',
            )}
        >
            <Icon
                aria-hidden="true"
                className={cn(
                    'mt-0.5 size-4 shrink-0',
                    isError ? 'text-destructive' : 'text-brand-ink',
                )}
            />
            <p className="flex-1">{message}</p>
            <button
                type="button"
                onClick={() => setDismissed(flash)}
                className="text-muted-foreground hover:text-foreground"
            >
                <X className="size-4" aria-hidden="true" />
                <span className="sr-only">{t('common.close')}</span>
            </button>
        </div>
    );
}
