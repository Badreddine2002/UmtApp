<?php

namespace App\Http\Middleware;

use App\Services\PublicContent;
use App\Services\SiteSettings;
use App\Support\Locales;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * @var string
     */
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Props shared with every page.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $locale = App::getLocale();

        return [
            ...parent::share($request),
            'name' => __('site.name'),
            'locale' => $locale,
            'dir' => Locales::direction($locale),
            'locales' => Locales::all(),
            'localeUrls' => fn () => $this->localeUrls($request),
            'timezone' => config('umt.display_timezone'),
            'navigation' => fn () => app(PublicContent::class)->navigation($locale),
            'site' => fn () => app(SiteSettings::class)->publicInfo($locale),
            'auth' => [
                'user' => fn () => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'locale' => $request->user()->locale,
                    'email_verified_at' => $request->user()->email_verified_at,
                    'two_factor_enabled' => ! is_null($request->user()->two_factor_confirmed_at),
                    'created_at' => $request->user()->created_at,
                    'updated_at' => $request->user()->updated_at,
                ] : null,
                'roles' => fn () => $request->user()?->getRoleNames()->values()->all() ?? [],
                'permissions' => fn () => $request->user()?->getAllPermissions()->pluck('name')->values()->all() ?? [],
                'isSuperAdmin' => fn () => (bool) $request->user()?->isSuperAdmin(),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'newsletter' => fn () => $request->session()->get('newsletter'),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * URL of the current page in every locale. Public pages whose slugs differ
     * per locale override this prop from their controller.
     *
     * @return array<string, string>
     */
    protected function localeUrls(Request $request): array
    {
        $segments = $request->segments();
        $hasLocalePrefix = Locales::isSupported($segments[0] ?? null);

        return collect(Locales::codes())
            ->mapWithKeys(function (string $code) use ($segments, $hasLocalePrefix) {
                if (! $hasLocalePrefix) {
                    return [$code => route('locale.switch', ['locale' => $code])];
                }

                $localized = $segments;
                $localized[0] = $code;

                return [$code => url(implode('/', $localized))];
            })
            ->all();
    }
}
