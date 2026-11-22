import { useLocale } from '@/hooks/use-locale';
import { formatDateTime, relativeTime } from '@/lib/dates';
import { cn } from '@/lib/utils';

type Props = {
    date: string | null;
    className?: string;
};

/**
 * "منذ 3 ساعات" / "il y a 3 heures" (full date after a week), with the
 * exact date as tooltip. Server and client clocks can differ by a few
 * seconds, hence suppressHydrationWarning.
 */
export function RelativeTime({ date, className }: Props) {
    const { regional } = useLocale();

    if (!date) {
        return null;
    }

    return (
        <time
            dateTime={date}
            title={formatDateTime(date, regional)}
            suppressHydrationWarning
            className={cn('text-[13px] text-meta', className)}
        >
            {relativeTime(date, regional)}
        </time>
    );
}
