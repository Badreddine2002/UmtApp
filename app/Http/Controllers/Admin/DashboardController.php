<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Phase 1: role summary only. Statistics are added in phase 4.
     */
    public function __invoke(Request $request): Response
    {
        return Inertia::render('admin/dashboard', [
            'lastLoginAt' => $request->user()->last_login_at?->toIso8601String(),
        ]);
    }
}
