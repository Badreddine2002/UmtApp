<?php

use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use Illuminate\Support\Facades\Route;

/*
| Personal account settings of the signed-in admin (/admin/settings/...).
*/
Route::middleware(['auth', 'can:admin.access'])->prefix('admin/settings')->group(function () {
    Route::redirect('/', '/admin/settings/profile');

    Route::get('profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('profile', [ProfileController::class, 'update'])->name('profile.update');

    Route::get('security', [SecurityController::class, 'edit'])->name('security.edit');

    Route::put('password', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');
});
