<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Subscriber;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Newsletter subscribers (super admin only).
 */
class SubscriberController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $subscribers = Subscriber::query()->whereNotNull('confirmed_at')
            ->when($search !== '', fn ($query) => $query->where('email', 'like', "%{$search}%"))
            ->latest()
            ->paginate(30)
            ->withQueryString()
            ->through(fn (Subscriber $subscriber) => [
                'id' => $subscriber->id,
                'email' => $subscriber->email,
                'locale' => $subscriber->locale,
                'created_at' => $subscriber->created_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/subscribers/index', [
            'subscribers' => $subscribers,
            'filters' => ['search' => $search],
        ]);
    }

    /**
     * CSV export, UTF-8 with a BOM so that Excel opens it correctly.
     */
    public function export(): StreamedResponse
    {
        return response()->streamDownload(function () {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['email', 'locale', 'subscribed_at']);

            Subscriber::query()->whereNotNull('confirmed_at')->orderBy('id')->chunk(500, function ($subscribers) use ($out) {
                foreach ($subscribers as $subscriber) {
                    fputcsv($out, [
                        preg_match('/^[=+@-]/', $subscriber->email) ? "'".$subscriber->email : $subscriber->email,
                        $subscriber->locale,
                        $subscriber->created_at?->toDateTimeString(),
                    ]);
                }
            });

            fclose($out);
        }, 'subscribers-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function destroy(Subscriber $subscriber): RedirectResponse
    {
        $subscriber->delete();

        return back()->with('success', __('admin.subscriber_deleted'));
    }
}
