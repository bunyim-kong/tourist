<?php

namespace App\Http\Controllers;

use App\Http\Requests\BookingRequest;
use App\Services\BookingService;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        return $request->user()->bookings()->with('room.hotel')->latest('id')->get();
    }

    public function store(BookingRequest $request, BookingService $service)
    {
        return response()->json($service->create($request->user(), $request->validated()), 201);
    }

    public function cancel(Request $request, int $id, BookingService $service)
    {
        return $service->change($id, ['status' => 'cancelled'], $request->user());
    }
}
