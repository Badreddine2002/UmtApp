<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;

class LocaleController extends Controller
{
    /**
     * The SetLocale middleware already stored the requested locale in the
     * session; persist it on the admin account too, then go back.
     */
    public function __invoke(Request $request): RedirectResponse
    {
        $request->user()?->forceFill(['locale' => App::getLocale()])->save();

        return redirect()->back(fallback: route('home'));
    }
}
