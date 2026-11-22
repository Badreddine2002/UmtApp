<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Messages received through the public contact form (super admin only).
 */
class ContactMessageController extends Controller
{
    public function index(Request $request): Response
    {
        $filter = $request->query('filter') === 'unread' ? 'unread' : 'all';

        $messages = ContactMessage::query()
            ->when($filter === 'unread', fn ($query) => $query->unread())
            ->latest()
            ->paginate(20)
            ->withQueryString()
            ->through(fn (ContactMessage $message) => [
                'id' => $message->id,
                'name' => $message->name,
                'email' => $message->email,
                'subject' => $message->subject,
                'excerpt' => str($message->message)->squish()->limit(120)->toString(),
                'is_read' => $message->read_at !== null,
                'created_at' => $message->created_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/messages/index', [
            'messages' => $messages,
            'filters' => ['filter' => $filter],
            'unreadCount' => ContactMessage::unread()->count(),
        ]);
    }

    public function show(ContactMessage $message): Response
    {
        $message->markAsRead();

        return Inertia::render('admin/messages/show', [
            'message' => [
                'id' => $message->id,
                'name' => $message->name,
                'email' => $message->email,
                'phone' => $message->phone,
                'subject' => $message->subject,
                'message' => $message->message,
                'locale' => $message->locale,
                'created_at' => $message->created_at?->toIso8601String(),
            ],
        ]);
    }

    public function destroy(ContactMessage $message): RedirectResponse
    {
        $message->delete();

        return to_route('admin.messages.index')->with('success', __('admin.message_deleted'));
    }
}
