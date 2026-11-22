import { Head, Link, useForm } from '@inertiajs/react';
import { Save, UserCog } from 'lucide-react';
import type { FormEvent } from 'react';
import { PageHeading } from '@/components/admin/page-heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useT } from '@/hooks/use-t';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes/admin';
import { index, store, update } from '@/routes/admin/users';
import type { AdminUserFormData, RoleName } from '@/types';

type Props = {
    /** null = create mode */
    user: AdminUserFormData | null;
};

type FormShape = {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: RoleName;
    is_active: boolean;
    locale: 'ar' | 'fr';
};

const ROLES: RoleName[] = ['publication_admin', 'super_admin'];

export default function UserForm({ user }: Props) {
    const { t } = useT();
    const isSelf = user?.is_current ?? false;
    const title = t(user ? 'admin.users.editTitle' : 'admin.users.createTitle');

    const form = useForm<FormShape>({
        name: user?.name ?? '',
        email: user?.email ?? '',
        password: '',
        password_confirmation: '',
        role: user?.role ?? 'publication_admin',
        is_active: user?.is_active ?? true,
        locale: user?.locale ?? 'ar',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (user) {
            form.put(update.url(user.id), { preserveScroll: true });
        } else {
            form.post(store.url(), { preserveScroll: true });
        }
    };

    return (
        <AdminLayout
            breadcrumbs={[
                { title: t('admin.dashboard'), href: dashboard() },
                { title: t('admin.modules.users'), href: index() },
                { title, href: index() },
            ]}
        >
            <Head title={title} />

            <form
                onSubmit={submit}
                noValidate
                className="flex flex-1 flex-col gap-6 p-4 md:p-6"
            >
                <PageHeading
                    icon={UserCog}
                    title={title}
                    description={user?.email}
                />

                <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
                    <section className="grid content-start gap-4 rounded-lg border p-5">
                        <div className="grid gap-2">
                            <Label htmlFor="name">
                                {t('admin.users.name')}
                            </Label>
                            <Input
                                id="name"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                autoComplete="name"
                                required
                                aria-invalid={Boolean(form.errors.name)}
                            />
                            <InputError message={form.errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">
                                {t('admin.users.email')}
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                dir="ltr"
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                autoComplete="off"
                                required
                                aria-invalid={Boolean(form.errors.email)}
                            />
                            <InputError message={form.errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password">
                                {t('admin.users.password')}
                            </Label>
                            <Input
                                id="password"
                                type="password"
                                dir="ltr"
                                value={form.data.password}
                                onChange={(e) =>
                                    form.setData('password', e.target.value)
                                }
                                autoComplete="new-password"
                                required={!user}
                                aria-invalid={Boolean(form.errors.password)}
                            />
                            {user && (
                                <p className="text-xs text-muted-foreground">
                                    {t('admin.users.passwordHint')}
                                </p>
                            )}
                            <InputError message={form.errors.password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">
                                {t('admin.users.passwordConfirmation')}
                            </Label>
                            <Input
                                id="password_confirmation"
                                type="password"
                                dir="ltr"
                                value={form.data.password_confirmation}
                                onChange={(e) =>
                                    form.setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                                autoComplete="new-password"
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="locale">
                                {t('admin.users.locale')}
                            </Label>
                            <select
                                id="locale"
                                value={form.data.locale}
                                onChange={(e) =>
                                    form.setData(
                                        'locale',
                                        e.target.value as 'ar' | 'fr',
                                    )
                                }
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                            >
                                <option value="ar">العربية</option>
                                <option value="fr">Français</option>
                            </select>
                            <InputError message={form.errors.locale} />
                        </div>
                    </section>

                    <section className="grid content-start gap-5 rounded-lg border p-5">
                        <fieldset className="grid gap-3" disabled={isSelf}>
                            <legend className="mb-1 text-sm font-medium">
                                {t('admin.users.role')}
                            </legend>
                            {ROLES.map((role) => (
                                <label
                                    key={role}
                                    className={cn(
                                        'flex cursor-pointer gap-3 rounded-md border p-3 transition-colors',
                                        form.data.role === role
                                            ? 'border-umt bg-brand-soft/60'
                                            : 'hover:bg-muted/50',
                                        isSelf &&
                                            'cursor-not-allowed opacity-70',
                                    )}
                                >
                                    <input
                                        type="radio"
                                        name="role"
                                        value={role}
                                        checked={form.data.role === role}
                                        onChange={() =>
                                            form.setData('role', role)
                                        }
                                        className="mt-1 accent-umt"
                                    />
                                    <span>
                                        <span className="block font-semibold text-headline">
                                            {t(`admin.roles.${role}`)}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {t(`admin.users.roleHints.${role}`)}
                                        </span>
                                    </span>
                                </label>
                            ))}
                            <InputError message={form.errors.role} />
                        </fieldset>

                        <div className="flex items-start gap-3">
                            <Checkbox
                                id="is_active"
                                checked={form.data.is_active}
                                disabled={isSelf}
                                onCheckedChange={(checked) =>
                                    form.setData('is_active', checked === true)
                                }
                            />
                            <div className="grid gap-1">
                                <Label htmlFor="is_active">
                                    {t('admin.users.isActive')}
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    {t('admin.users.isActiveHint')}
                                </p>
                            </div>
                        </div>

                        {isSelf && (
                            <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                                {t('admin.users.selfHint')}
                            </p>
                        )}
                    </section>
                </div>

                <div className="flex gap-2">
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? (
                            <Spinner />
                        ) : (
                            <Save aria-hidden="true" />
                        )}
                        {t('admin.form.save')}
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={index()}>{t('admin.form.cancel')}</Link>
                    </Button>
                </div>
            </form>
        </AdminLayout>
    );
}
