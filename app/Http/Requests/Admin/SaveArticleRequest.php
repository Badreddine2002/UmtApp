<?php

namespace App\Http\Requests\Admin;

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Support\VideoUrl;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

/**
 * Create / update a post. Arabic is required, French optional (but a French
 * title is required as soon as any French field is filled).
 */
class SaveArticleRequest extends FormRequest
{
    public function authorize(): bool
    {
        $article = $this->route('article');

        $user = $this->user();
        $canSave = $article instanceof Article
            ? $user->can('update', $article)
            : $user->can('create', Article::class);

        if ($this->input('status') === ContentStatus::Published->value) {
            return $canSave && $user->can('publish', $article ?? Article::class);
        }

        return $canSave;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'ar.title' => ['required', 'string', 'max:255'],
            'ar.subtitle' => ['nullable', 'string', 'max:500'],
            'ar.body' => ['nullable', 'string', 'max:100000'],

            'fr.title' => ['nullable', 'string', 'max:255', 'required_with:fr.subtitle,fr.body'],
            'fr.subtitle' => ['nullable', 'string', 'max:500'],
            'fr.body' => ['nullable', 'string', 'max:100000'],

            'image' => ['nullable', File::image()->types(['jpg', 'jpeg', 'png', 'webp'])->max(5 * 1024), Rule::dimensions()->maxWidth(5000)->maxHeight(5000)],
            'remove_image' => ['boolean'],
            'document' => ['nullable', File::types(['pdf', 'doc', 'docx'])->max(10 * 1024)],
            'remove_document' => ['boolean'],

            'video_url' => [
                'nullable',
                'url:http,https',
                'max:500',
                function (string $attribute, mixed $value, Closure $fail) {
                    if (! VideoUrl::isSupported($value)) {
                        $fail(__('admin.video_url_unsupported'));
                    }
                },
            ],

            'status' => ['required', Rule::enum(ContentStatus::class)],
            'is_featured' => ['boolean'],
            'is_breaking' => ['boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'ar.title' => __('admin.fields.title_ar'),
            'ar.subtitle' => __('admin.fields.subtitle_ar'),
            'ar.body' => __('admin.fields.body_ar'),
            'fr.title' => __('admin.fields.title_fr'),
            'fr.subtitle' => __('admin.fields.subtitle_fr'),
            'fr.body' => __('admin.fields.body_fr'),
            'image' => __('admin.fields.image'),
            'document' => __('admin.fields.document'),
            'video_url' => __('admin.fields.video_url'),
            'status' => __('admin.fields.status'),
        ];
    }
}
