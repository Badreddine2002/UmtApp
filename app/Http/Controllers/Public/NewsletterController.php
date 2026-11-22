<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Subscriber;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Str;

/**
 * Newsletter sign-up (footer form): POST /{locale}/newsletter.
 * The answer is the same whether the address was new or already known,
 * so the form cannot be used to check who is subscribed.
 */
class NewsletterController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        // The client sends X-Inertia-Error-Bag: newsletter, so these errors
        // never mix with another form on the same page (e.g. contact).
        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:150'],
            'website' => ['nullable', 'string', 'max:255'], // honeypot
        ], [], ['email' => __('site.contact_fields.email')]);

        if (blank($data['website'] ?? null)) {
            Subscriber::firstOrCreate(
                ['email' => Str::lower($data['email'])],
                ['locale' => App::getLocale(), 'ip_address' => $request->ip()],
            );
        }

        return back()->with('newsletter', __('site.newsletter_thanks'));
    }
}
