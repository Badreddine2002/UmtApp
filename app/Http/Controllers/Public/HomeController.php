<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Services\PublicContent;
use App\Support\PublicUrls;
use App\Support\Seo;
use Illuminate\Support\Facades\App;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(PublicContent $content): Response
    {
        $locale = App::getLocale();

        return Inertia::render('public/home', [
            ...$content->home($locale),
            'mostRead' => $content->mostRead($locale),
            'feed' => $content->feed($locale),
            'seo' => Seo::make(
                title: __('site.name'),
                description: __('site.description'),
                path: PublicUrls::home($locale),
                alternates: ['ar' => PublicUrls::home('ar'), 'fr' => PublicUrls::home('fr')],
            ),
        ]);
    }
}
