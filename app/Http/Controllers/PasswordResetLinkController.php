<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\Support\Responsable;
use Illuminate\Support\Str;
use Laravel\Fortify\Contracts\SuccessfulPasswordResetLinkRequestResponse;
use Laravel\Fortify\Fortify;
use Laravel\Fortify\Http\Controllers\PasswordResetLinkController as FortifyPasswordResetLinkController;
use Laravel\Fortify\Http\Requests\SendPasswordResetLinkRequest;

class PasswordResetLinkController extends FortifyPasswordResetLinkController
{
    public function __construct()
    {
        $this->middleware('throttle:5,1,password-reset')->only('store');
    }

    public function store(SendPasswordResetLinkRequest $request): Responsable
    {
        $email = $request->string(Fortify::email())->toString();
        $this->broker()->sendResetLink([
            Fortify::email() => config('fortify.lowercase_usernames') ? Str::lower($email) : $email,
        ]);

        return app(SuccessfulPasswordResetLinkRequestResponse::class, ['status' => 'passwords.request_received']);
    }
}
