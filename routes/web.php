<?php

use App\Http\Controllers\LocaleController;
use App\Http\Controllers\Public\ArticleController;
use App\Http\Controllers\Public\ContactController;
use App\Http\Controllers\Public\HomeController;
use App\Http\Controllers\Public\NewsletterController;
use App\Http\Controllers\Public\SectionController;
use App\Support\Locales;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public website (localized: /ar/..., /fr/...)
|--------------------------------------------------------------------------
*/

Route::get('/', function (Request $request) {
    $preferred = $request->getPreferredLanguage(Locales::codes());

    return redirect()->route('home', [
        'locale' => $request->session()->get('locale', $preferred === 'fr' ? 'fr' : Locales::default()),
    ]);
})->name('root');

Route::prefix('{locale}')
    ->where(['locale' => Locales::routePattern()])
    ->group(function () {
        Route::get('/', HomeController::class)->name('home');

        Route::get('contact', [ContactController::class, 'show'])->name('contact');
        Route::post('contact', [ContactController::class, 'store'])
            ->middleware('throttle:5,1')
            ->name('contact.store');
        Route::post('newsletter', NewsletterController::class)
            ->middleware('throttle:5,1')
            ->name('newsletter.store');

        // Keep these two last: they match any slug (specific pages such as
        // /search or /contact must be declared above them).
        Route::get('{category}', SectionController::class)->name('sections.show');
        Route::get('{category}/{article}', ArticleController::class)->name('articles.show');
    });

/*
| Language switch for non-localized pages (login, admin).
*/
Route::get('locale/{locale}', LocaleController::class)
    ->where('locale', Locales::routePattern())
    ->name('locale.switch');

require __DIR__.'/settings.php';
