<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Temporary page for admin modules that are not built yet (phase 4).
 * The module key is derived from the route name: "admin.articles.index" → "articles".
 */
class ModulePlaceholderController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $module = Str::of($request->route()->getName())
            ->after('admin.')
            ->beforeLast('.index')
            ->toString();

        return Inertia::render('admin/module-placeholder', [
            'module' => $module,
        ]);
    }
}
