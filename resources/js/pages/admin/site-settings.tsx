import { Head, useForm } from '@inertiajs/react';
import { Save, Settings } from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { SocialIcon, socialLabels } from '@/components/public/social-icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useT } from '@/hooks/use-t';
import type { TranslationKey } from '@/i18n';
import AdminLayout from '@/layouts/admin-layout';
import { dashboard } from '@/routes/admin';
import { edit, update } from '@/routes/admin/site-settings';
import type { SocialNetwork } from '@/types';

type SettingsForm = {
    contact__city_ar: string;
    contact__city_fr: string;
    contact__country_ar: string;
    contact__country_fr: string;
    contact__phone: string;
    contact__email: string;
    social__facebook: string;
    social__instagram: string;
    social__youtube: string;
};

type Props = {
    settings: SettingsForm;
};

type Field = {
    name: keyof SettingsForm;
    label: TranslationKey;
    dir?: 'rtl' | 'ltr';
    type?: string;
};

const contactFields: Field[] = [
    {
        name: 'contact__city_ar',
        label: 'admin.siteSettings.cityAr',
        dir: 'rtl',
    },
    {
        name: 'contact__city_fr',
        label: 'admin.siteSettings.cityFr',
        dir: 'ltr',
    },
    {
        name: 'contact__country_ar',
        label: 'admin.siteSettings.countryAr',
        dir: 'rtl',
    },
    {
        name: 'contact__country_fr',
        label: 'admin.siteSettings.countryFr',
        dir: 'ltr',
    },
    {
        name: 'contact__phone',
        label: 'admin.siteSettings.phone',
        dir: 'ltr',
        type: 'tel',
    },
    {
        name: 'contact__email',
        label: 'admin.siteSettings.email',
        dir: 'ltr',
        type: 'email',
    },
];

const socialNetworks: SocialNetwork[] = ['facebook', 'instagram', 'youtube'];

/**
 * Site settings (super admin): contact details & social links shown in the
 * public header and footer.
 */
export default function SiteSettingsPage({ settings }: Props) {
    const { t } = useT();
    const form = useForm<SettingsForm>(settings);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put(update.url(), { preserveScroll: true });
    };

    return (
        <AdminLayout
            breadcrumbs={[
                { title: t('admin.dashboard'), href: dashboard() },
                { title: t('admin.modules.siteSettings'), href: edit() },
            ]}
        >
            <Head title={t('admin.modules.siteSettings')} />

            <form
                onSubmit={submit}
                className="flex flex-1 flex-col gap-6 p-4 md:p-6"
                noValidate
            >
                <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-md bg-brand-soft text-umt">
                        <Settings className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                        <h1 className="text-2xl font-bold text-headline">
                            {t('admin.modules.siteSettings')}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {t('admin.siteSettings.description')}
                        </p>
                    </div>
                </div>

                <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
                    <section
                        aria-labelledby="contact-heading"
                        className="grid content-start gap-4 rounded-lg border p-5"
                    >
                        <h2
                            id="contact-heading"
                            className="font-semibold text-headline"
                        >
                            {t('admin.siteSettings.contact')}
                        </h2>
                        {contactFields.map((field) => (
                            <div key={field.name} className="grid gap-2">
                                <Label htmlFor={field.name}>
                                    {t(field.label)}
                                </Label>
                                <Input
                                    id={field.name}
                                    type={field.type ?? 'text'}
                                    dir={field.dir}
                                    value={form.data[field.name]}
                                    onChange={(e) =>
                                        form.setData(field.name, e.target.value)
                                    }
                                    aria-invalid={Boolean(
                                        form.errors[field.name],
                                    )}
                                />
                                <InputError message={form.errors[field.name]} />
                            </div>
                        ))}
                    </section>

                    <section
                        aria-labelledby="social-heading"
                        className="grid content-start gap-4 rounded-lg border p-5"
                    >
                        <div>
                            <h2
                                id="social-heading"
                                className="font-semibold text-headline"
                            >
                                {t('admin.siteSettings.social')}
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                {t('admin.siteSettings.socialHint')}
                            </p>
                        </div>
                        {socialNetworks.map((network) => {
                            const name = `social__${network}` as const;

                            return (
                                <div key={network} className="grid gap-2">
                                    <Label
                                        htmlFor={name}
                                        className="flex items-center gap-2"
                                    >
                                        <SocialIcon
                                            network={network}
                                            className="size-4 text-umt"
                                        />
                                        {socialLabels[network]}
                                    </Label>
                                    <Input
                                        id={name}
                                        type="url"
                                        dir="ltr"
                                        placeholder="https://"
                                        value={form.data[name]}
                                        onChange={(e) =>
                                            form.setData(name, e.target.value)
                                        }
                                        aria-invalid={Boolean(
                                            form.errors[name],
                                        )}
                                    />
                                    <InputError message={form.errors[name]} />
                                </div>
                            );
                        })}
                    </section>
                </div>

                <div>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? (
                            <Spinner />
                        ) : (
                            <Save aria-hidden="true" />
                        )}
                        {t('admin.siteSettings.save')}
                    </Button>
                </div>
            </form>
        </AdminLayout>
    );
}
