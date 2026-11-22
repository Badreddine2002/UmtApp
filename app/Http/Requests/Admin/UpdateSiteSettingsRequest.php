<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSiteSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('settings.manage');
    }

    /**
     * Field names use "__" instead of "." (contact__city_ar ↔ contact.city_ar)
     * so they stay flat in forms.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'contact__city_ar' => ['required', 'string', 'max:100'],
            'contact__city_fr' => ['required', 'string', 'max:100'],
            'contact__country_ar' => ['required', 'string', 'max:100'],
            'contact__country_fr' => ['required', 'string', 'max:100'],
            'contact__phone' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+\s().-]+$/'],
            'contact__email' => ['nullable', 'email', 'max:150'],
            'social__facebook' => ['nullable', 'url:https', 'max:255'],
            'social__instagram' => ['nullable', 'url:https', 'max:255'],
            'social__youtube' => ['nullable', 'url:https', 'max:255'],
        ];
    }

    /**
     * @return array<string, string|null>
     */
    public function settings(): array
    {
        return collect($this->validated())
            ->mapWithKeys(fn ($value, string $field) => [str_replace('__', '.', $field) => $value])
            ->all();
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return collect(array_keys($this->rules()))
            ->mapWithKeys(fn (string $field) => [$field => __('admin.settings_fields.'.$field)])
            ->all();
    }
}
