<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\BookingService;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        return Booking::with(['room.hotel', 'user:id,name,email,phone'])->when($request->status, fn ($q, $status) => $q->where('status', $status))->latest('id')->get();
    }

    public function update(Request $request, int $id, BookingService $service)
    {
        $data = $request->validate(['status' => 'required_without:payment_status|in:checked_in,completed,cancelled', 'payment_status' => 'required_without:status|in:paid']);

        return $service->change($id, $data)->load('user:id,name,email,phone');
    }
}
