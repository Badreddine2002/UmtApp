<?php

namespace Database\Seeders;

use App\Enums\RoleName;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Initial admin accounts, read from .env (no credentials in the code):
 *
 *   SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD
 *   PUBLICATION_ADMIN_EMAILS   comma-separated list (optional)
 *   PUBLICATION_ADMIN_PASSWORD
 *
 * When a password is missing, a random one is generated and printed once
 * in the console (in production the seeder refuses to run instead).
 */
class AdminUsersSeeder extends Seeder
{
    public function run(): void
    {
        $superEmail = env('SUPER_ADMIN_EMAIL');

        if (blank($superEmail)) {
            $this->command?->warn('SUPER_ADMIN_EMAIL is not set in .env: no admin account created.');

            return;
        }

        $this->createAccount(
            name: env('SUPER_ADMIN_NAME', 'المدير العام'),
            email: $superEmail,
            password: $this->password('SUPER_ADMIN_PASSWORD', $superEmail),
            role: RoleName::SuperAdmin,
        );

        $publicationEmails = array_filter(array_map('trim', explode(',', (string) env('PUBLICATION_ADMIN_EMAILS', ''))));

        foreach ($publicationEmails as $index => $email) {
            $this->createAccount(
                name: 'مسؤول النشر '.($index + 1),
                email: $email,
                password: $this->password('PUBLICATION_ADMIN_PASSWORD', $email),
                role: RoleName::PublicationAdmin,
            );
        }
    }

    private function createAccount(string $name, string $email, string $password, RoleName $role): void
    {
        $user = User::withTrashed()->firstOrNew(['email' => Str::lower($email)]);
        $user->fill([
            'name' => $user->exists ? $user->name : $name,
            'password' => $password,
            'locale' => $user->locale ?? 'ar',
        ]);
        $user->forceFill([
            'is_active' => true,
            'deleted_at' => null,
            'email_verified_at' => $user->email_verified_at ?? now(),
        ]);
        $user->save();

        $user->syncRoles([$role->value]);
    }

    private function password(string $key, string $email): string
    {
        $password = env($key);

        if (filled($password)) {
            return $password;
        }

        if (app()->isProduction()) {
            throw new RuntimeException("Set {$key} in .env before seeding admin accounts in production.");
        }

        $generated = Str::password(16, symbols: false);
        $this->command?->info("Generated password for {$email}: {$generated}");

        return $generated;
    }
}
