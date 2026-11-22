<?php

namespace App\Http\Middleware;

use App\Support\Locales;
use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\Response;

/**
 * Resolves the active locale.
 *
 * Priority: {locale} route parameter (public site) → session (last language
 * the visitor used) → authenticated user's preference (admin) → default.
 */
class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $route = $request->route();
        $routeLocale = $route?->parameter('locale');

        if (Locales::isSupported($routeLocale)) {
            $locale = $routeLocale;
            $request->session()->put('locale', $locale);

            // Controllers never need the {locale} argument; URL::defaults fills it for route().
            $route->forgetParameter('locale');
        } else {
            $locale = collect([
                $request->session()->get('locale'),
                $request->user()?->locale,
            ])->first(fn ($candidate) => Locales::isSupported($candidate), Locales::default());
        }

        App::setLocale($locale);
        Carbon::setLocale($locale);
        CarbonImmutable::setLocale($locale);
        URL::defaults(['locale' => $locale]);

        return $next($request);
    }
}
