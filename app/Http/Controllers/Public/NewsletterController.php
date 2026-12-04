<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Subscriber;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Throwable;

class NewsletterController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:150'],
            'website' => ['nullable', 'string', 'max:255'],
        ], [], ['email' => __('site.contact_fields.email')]);

        if (blank($data['website'] ?? null)) {
            $subscriber = Subscriber::firstOrCreate(
                ['email' => Str::lower($data['email'])],
                ['locale' => App::getLocale(), 'ip_address' => $request->ip()],
            );

            $key = 'newsletter-confirm:'.$subscriber->getKey();

            if ($subscriber->confirmed_at === null && Cache::add($key, true, now()->addHour())) {
                $url = URL::temporarySignedRoute('newsletter.confirm', now()->addDay(), [
                    'locale' => App::getLocale(),
                    'subscriber' => $subscriber,
                ]);
                $subject = __('site.newsletter_confirm');

                try {
                    Mail::raw($subject.":\n\n".$url, fn ($message) => $message->to($subscriber->email)->subject($subject));
                } catch (Throwable $exception) {
                    Cache::forget($key);
                    report($exception);
                }
            }
        }

        return back()->with('newsletter', __('site.newsletter_thanks'));
    }

    public function confirm(Request $request, Subscriber $subscriber): View|RedirectResponse
    {
        if ($request->isMethod('GET')) {
            return view('newsletter-confirm', ['action' => $request->fullUrl()]);
        }

        Subscriber::query()->whereKey($subscriber->getKey())->whereNull('confirmed_at')
            ->update(['confirmed_at' => now()]);

        return to_route('home', ['locale' => App::getLocale()])->with('newsletter', __('site.newsletter_confirmed'));
    }
}
