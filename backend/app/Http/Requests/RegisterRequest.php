<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function rules(): array
    {
        return ['name' => 'required|string|max:255', 'email' => 'required|string|email|max:255|unique:users', 'phone' => 'nullable|string|max:30', 'password' => 'required|string|min:8|max:72|confirmed', 'role' => 'missing'];
    }
}
