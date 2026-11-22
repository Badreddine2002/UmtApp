<?php

namespace App\Http\Requests\Admin;

use App\Enums\RoleName;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

/**
 * Create / update an admin account (super admin only).
 */
class SaveUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('users.manage');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var User|null $user */
        $user = $this->route('user');

        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:150',
                Rule::unique('users', 'email')->ignore($user?->id),
            ],
            'password' => [$user ? 'nullable' : 'required', 'string', Password::defaults(), 'confirmed'],
            'role' => ['required', Rule::enum(RoleName::class)],
            'is_active' => ['boolean'],
            'locale' => ['required', Rule::in(['ar', 'fr'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => __('admin.user_fields.name'),
            'email' => __('admin.user_fields.email'),
            'password' => __('admin.user_fields.password'),
            'role' => __('admin.user_fields.role'),
            'locale' => __('admin.user_fields.locale'),
        ];
    }
}
