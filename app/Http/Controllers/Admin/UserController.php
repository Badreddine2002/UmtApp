<?php

namespace App\Http\Controllers\Admin;

use App\Enums\RoleName;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveUserRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Admin accounts and roles (super admin only, see routes/admin.php).
 *
 * Safety rules: an admin cannot delete, deactivate or demote their own
 * account, and the platform always keeps at least one active super admin.
 */
class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $users = User::query()
            ->with('roles')
            ->when($search !== '', fn ($query) => $query->where(fn ($q) => $q
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")))
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->roles->first()?->name,
                'is_active' => $user->is_active,
                'last_login_at' => $user->last_login_at?->toIso8601String(),
                'created_at' => $user->created_at?->toIso8601String(),
                'is_current' => $user->is($request->user()),
            ]);

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'filters' => ['search' => $search],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/users/form', [
            'user' => null,
        ]);
    }

    public function store(SaveUserRequest $request): RedirectResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($data) {
            $user = new User([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'locale' => $data['locale'],
            ]);
            $user->forceFill([
                'is_active' => $data['is_active'] ?? true,
                'email_verified_at' => now(),
            ])->save();

            $user->syncRoles([$data['role']]);
        });

        return to_route('admin.users.index')->with('success', __('admin.user_saved'));
    }

    public function edit(Request $request, User $user): Response
    {
        $user->load('roles');

        return Inertia::render('admin/users/form', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->roles->first()?->name ?? RoleName::PublicationAdmin->value,
                'is_active' => $user->is_active,
                'locale' => $user->locale,
                'is_current' => $user->is($request->user()),
            ],
        ]);
    }

    public function update(SaveUserRequest $request, User $user): RedirectResponse
    {
        $data = $request->validated();
        $isActive = (bool) ($data['is_active'] ?? false);
        $staysSuperAdmin = $data['role'] === RoleName::SuperAdmin->value;

        if ($user->is($request->user()) && (! $isActive || ! $staysSuperAdmin)) {
            throw ValidationException::withMessages(['role' => __('admin.cannot_demote_self')]);
        }

        if ($user->isSuperAdmin() && (! $staysSuperAdmin || ! $isActive)) {
            $this->ensureAnotherActiveSuperAdmin($user, 'role');
        }

        DB::transaction(function () use ($user, $data, $isActive) {
            $user->fill([
                'name' => $data['name'],
                'email' => $data['email'],
                'locale' => $data['locale'],
            ]);

            if (filled($data['password'] ?? null)) {
                $user->password = $data['password'];
            }

            $user->forceFill(['is_active' => $isActive])->save();
            $user->syncRoles([$data['role']]);
        });

        return to_route('admin.users.index')->with('success', __('admin.user_saved'));
    }

    /**
     * Soft delete: the account can no longer sign in.
     */
    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->is($request->user())) {
            return back()->with('error', __('admin.cannot_delete_self'));
        }

        if ($user->isSuperAdmin()) {
            $this->ensureAnotherActiveSuperAdmin($user, 'user');
        }

        $user->delete();

        return to_route('admin.users.index')->with('success', __('admin.user_deleted'));
    }

    private function ensureAnotherActiveSuperAdmin(User $user, string $field): void
    {
        $others = User::role(RoleName::SuperAdmin->value)
            ->active()
            ->whereKeyNot($user->id)
            ->exists();

        if (! $others) {
            throw ValidationException::withMessages([$field => __('admin.last_super_admin')]);
        }
    }
}
