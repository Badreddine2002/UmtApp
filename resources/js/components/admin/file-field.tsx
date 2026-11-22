import { FileText, ImagePlus, RotateCcw, Upload, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useT } from '@/hooks/use-t';
import { cn } from '@/lib/utils';
import type { StoredFile } from '@/types';

type Props = {
    label: string;
    hint: string;
    accept: string;
    variant: 'image' | 'document';
    /** File already stored on the server (edit mode). */
    current: StoredFile | null;
    /** Newly selected file (not uploaded yet). */
    file: File | null;
    /** The stored file is marked for removal. */
    removed: boolean;
    onSelect: (file: File | null) => void;
    onRemove: () => void;
    onUndoRemove: () => void;
    error?: string;
};

const formatSize = (bytes: number): string =>
    bytes >= 1024 * 1024
        ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
        : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/**
 * Upload field for one image or one document, with preview, replace,
 * remove and undo.
 */
export function FileField({
    label,
    hint,
    accept,
    variant,
    current,
    file,
    removed,
    onSelect,
    onRemove,
    onUndoRemove,
    error,
}: Props) {
    const { t } = useT();
    const id = useId();
    const inputRef = useRef<HTMLInputElement>(null);

    const previewUrl = useMemo(
        () => (file && variant === 'image' ? URL.createObjectURL(file) : null),
        [file, variant],
    );

    useEffect(
        () => () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        },
        [previewUrl],
    );

    const shown: { name: string; size: number; url: string | null } | null =
        file
            ? { name: file.name, size: file.size, url: previewUrl }
            : current && !removed
              ? { name: current.name, size: current.size, url: current.url }
              : null;

    const clearSelection = () => {
        onSelect(null);

        if (inputRef.current) {
            inputRef.current.value = '';
        }
    };

    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>

            <input
                ref={inputRef}
                id={id}
                type="file"
                accept={accept}
                className="sr-only"
                onChange={(event) => onSelect(event.target.files?.[0] ?? null)}
                aria-describedby={`${id}-hint`}
                aria-invalid={Boolean(error)}
            />

            {shown ? (
                <div className="overflow-hidden rounded-md border">
                    {variant === 'image' && shown.url && (
                        <img
                            src={shown.url}
                            alt=""
                            className="aspect-video w-full bg-skeleton object-cover"
                        />
                    )}
                    <div className="flex items-center gap-3 p-3">
                        {variant === 'document' && (
                            <FileText
                                className="size-8 shrink-0 text-umt"
                                aria-hidden="true"
                            />
                        )}
                        <div className="min-w-0 flex-1">
                            {variant === 'document' && current && !file ? (
                                <a
                                    href={current.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block truncate text-sm font-medium hover:underline"
                                >
                                    {shown.name}
                                </a>
                            ) : (
                                <p className="truncate text-sm font-medium">
                                    {shown.name}
                                </p>
                            )}
                            <p className="text-xs text-muted-foreground">
                                {formatSize(shown.size)}
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => inputRef.current?.click()}
                        >
                            <Upload aria-hidden="true" />
                            {t('admin.form.replaceFile')}
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={file ? clearSelection : onRemove}
                        >
                            <X aria-hidden="true" />
                            <span className="sr-only">
                                {t('admin.form.removeFile')}
                            </span>
                        </Button>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className={cn(
                        'flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 py-8 text-sm text-muted-foreground transition-colors hover:border-brand hover:bg-brand-soft hover:text-umt',
                        error && 'border-destructive',
                    )}
                >
                    {variant === 'image' ? (
                        <ImagePlus className="size-7" aria-hidden="true" />
                    ) : (
                        <FileText className="size-7" aria-hidden="true" />
                    )}
                    <span className="font-medium">
                        {t('admin.form.chooseFile')}
                    </span>
                </button>
            )}

            {removed && current && !file && (
                <p className="flex items-center gap-2 text-xs text-amber-700">
                    {t('admin.form.fileRemoved')}
                    <button
                        type="button"
                        onClick={onUndoRemove}
                        className="inline-flex items-center gap-1 font-semibold underline"
                    >
                        <RotateCcw className="size-3" aria-hidden="true" />
                        {t('admin.form.undo')}
                    </button>
                </p>
            )}

            <p id={`${id}-hint`} className="text-xs text-muted-foreground">
                {hint}
            </p>
            <InputError message={error} />
        </div>
    );
}
