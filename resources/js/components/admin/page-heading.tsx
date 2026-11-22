import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type Props = {
    icon: LucideIcon;
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
};

/** Title row of an admin page: icon tile, title, description, actions. */
export function PageHeading({
    icon: Icon,
    title,
    description,
    actions,
}: Props) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-md bg-brand-soft text-umt">
                    <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                    <h1 className="text-2xl font-bold text-headline">
                        {title}
                    </h1>
                    {description && (
                        <p className="text-sm text-muted-foreground">
                            {description}
                        </p>
                    )}
                </div>
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}
