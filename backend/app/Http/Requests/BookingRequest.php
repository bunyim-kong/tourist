<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BookingRequest extends FormRequest
{
    public function rules(): array
    {
        return ['room_id' => 'required|integer|exists:rooms,id', 'check_in' => 'required|date_format:Y-m-d|after_or_equal:today', 'check_out' => 'required|date_format:Y-m-d|after:check_in', 'guests' => 'required|integer|min:1', 'note' => 'nullable|string|max:2000'];
    }
}
