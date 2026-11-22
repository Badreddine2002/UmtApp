<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;

/**
 * Read-only activity log (super admin only).
 */
class ActivityLogController extends Controller
{
    public function index(Request $request): Response
    {
        $logNames = Activity::query()
            ->whereNotNull('log_name')
            ->distinct()
            ->orderBy('log_name')
            ->pluck('log_name')
            ->values();

        $log = $request->query('log');
        $log = is_string($log) && $logNames->contains($log) ? $log : null;

        $activities = Activity::query()
            ->with('causer')
            ->when($log, fn ($query) => $query->where('log_name', $log))
            ->latest('id')
            ->paginate(30)
            ->withQueryString()
            ->through(fn (Activity $activity) => [
                'id' => $activity->id,
                'log_name' => $activity->log_name,
                'description' => $activity->description,
                'event' => $activity->event,
                'subject_type' => $activity->subject_type ? class_basename($activity->subject_type) : null,
                'subject_id' => $activity->subject_id,
                'causer' => $activity->causer instanceof User ? $activity->causer->name : null,
                'changes' => array_keys((array) $activity->properties->get('attributes', [])),
                'created_at' => $activity->created_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/activity-log/index', [
            'activities' => $activities,
            'logNames' => $logNames,
            'filters' => ['log' => $log],
        ]);
    }
}
