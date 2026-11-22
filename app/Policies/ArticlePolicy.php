<?php

namespace App\Policies;

use App\Models\Article;
use App\Models\User;

/**
 * The super admin passes every check through Gate::before.
 */
class ArticlePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('articles.view');
    }

    public function create(User $user): bool
    {
        return $user->can('articles.create');
    }

    public function update(User $user, Article $article): bool
    {
        return $user->can('articles.update');
    }

    public function publish(User $user, ?Article $article = null): bool
    {
        return $user->can('articles.publish');
    }

    /** Soft delete (moves to the trash). */
    public function delete(User $user, Article $article): bool
    {
        return $user->can('articles.delete');
    }

    public function restore(User $user, Article $article): bool
    {
        return $user->can('articles.restore');
    }

    /** Permanent deletion: super admin only. */
    public function forceDelete(User $user, Article $article): bool
    {
        return $user->can('articles.force_delete');
    }
}
