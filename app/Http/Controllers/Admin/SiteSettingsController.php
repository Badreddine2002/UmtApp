<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateSiteSettingsRequest;
use App\Services\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Site settings (super admin): contact details and social links shown in
 * the public header/footer.
 */
class SiteSettingsController extends Controller
{
    public function edit(SiteSettings $settings): Response
    {
        return Inertia::render('admin/site-settings', [
            'settings' => collect($settings->all())
                ->mapWithKeys(fn (?string $value, string $key) => [str_replace('.', '__', $key) => $value ?? ''])
                ->all(),
        ]);
    }

    public function update(UpdateSiteSettingsRequest $request, SiteSettings $settings): RedirectResponse
    {
        $settings->save($request->settings());

        activity('settings')
            ->causedBy($request->user())
            ->withProperties(['keys' => array_keys($request->settings())])
            ->log('site settings updated');

        return to_route('admin.site-settings.edit')->with('success', __('admin.saved'));
    }
}
