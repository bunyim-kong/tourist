<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request)
    {
        abort_unless($request->hasSession(), 419);
        $data = $request->validated();
        $user = User::create($data);
        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return response()->json($user->refresh(), 201);
    }

    public function login(LoginRequest $request)
    {
        abort_unless($request->hasSession(), 419);
        $credentials = $request->validated();
        if (! Auth::guard('web')->attempt($credentials)) {
            throw ValidationException::withMessages(['email' => __('auth.failed')]);
        }
        $request->session()->regenerate();

        return Auth::guard('web')->user();
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    public function me(Request $request)
    {
        return $request->user();
    }
}
