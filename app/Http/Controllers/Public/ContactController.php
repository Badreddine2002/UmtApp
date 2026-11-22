<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\ContactMessageRequest;
use App\Models\ContactMessage;
use App\Services\PublicContent;
use App\Support\Seo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\App;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Contact page: /{locale}/contact. Messages land in the admin inbox
 * ("رسائل الاتصال").
 */
class ContactController extends Controller
{
    public function show(PublicContent $content): Response
    {
        $locale = App::getLocale();
        $alternates = ['ar' => '/ar/contact', 'fr' => '/fr/contact'];

        return Inertia::render('public/contact', [
            'feed' => $content->feed($locale),
            'localeUrls' => array_map(fn (string $path) => url($path), $alternates),
            'seo' => Seo::make(
                title: __('site.contact_title'),
                description: __('site.contact_description'),
                path: $alternates[$locale],
                alternates: $alternates,
            ),
        ]);
    }

    public function store(ContactMessageRequest $request): RedirectResponse
    {
        if (! $request->isSpam()) {
            ContactMessage::create([
                ...$request->safe()->except('website'),
                'locale' => App::getLocale(),
                'ip_address' => $request->ip(),
            ]);
        }

        return back()->with('success', __('site.contact_sent'));
    }
}
