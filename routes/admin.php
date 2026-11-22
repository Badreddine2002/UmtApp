<?php

use App\Http\Controllers\Admin\ActivityLogController;
use App\Http\Controllers\Admin\ContactMessageController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ModulePlaceholderController;
use App\Http\Controllers\Admin\SectionArticleController;
use App\Http\Controllers\Admin\SiteSettingsController;
use App\Http\Controllers\Admin\SubscriberController;
use App\Http\Controllers\Admin\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Admin dashboard (/admin)
|--------------------------------------------------------------------------
|
| Loaded from bootstrap/app.php with: web, auth, can:admin.access,
| prefix "admin" and route-name prefix "admin.".
|
*/

Route::get('/', DashboardController::class)->name('dashboard');

/*
| Section posts: /admin/sections/{key}/articles[/create|/{id}/edit]
| Authorization: ArticlePolicy (+ SaveArticleRequest::authorize).
*/
Route::resource('sections.articles', SectionArticleController::class)
    ->except('show')
    ->scoped(['section' => 'key']);

/*
| Site settings (super admin): contact details & social links.
*/
Route::middleware('can:settings.manage')->group(function () {
    Route::get('site-settings', [SiteSettingsController::class, 'edit'])->name('site-settings.edit');
    Route::put('site-settings', [SiteSettingsController::class, 'update'])->name('site-settings.update');
});

/*
| Administration (super admin only).
*/
Route::resource('users', UserController::class)
    ->except('show')
    ->middleware('can:users.manage');

Route::resource('messages', ContactMessageController::class)
    ->only(['index', 'show', 'destroy'])
    ->middleware('can:messages.manage');

Route::middleware('can:subscribers.manage')->group(function () {
    Route::get('subscribers/export', [SubscriberController::class, 'export'])->name('subscribers.export');
    Route::resource('subscribers', SubscriberController::class)->only(['index', 'destroy']);
});

Route::get('activity-log', [ActivityLogController::class, 'index'])
    ->middleware('can:activity_log.view')
    ->name('activity-log.index');

/*
| "هياكل" (regional unions & sectoral federations): dedicated module, not
| built yet (placeholder page).
*/
Route::get('structures', ModulePlaceholderController::class)
    ->middleware('can:articles.view')
    ->name('structures.index');
