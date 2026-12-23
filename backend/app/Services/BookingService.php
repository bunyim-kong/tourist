<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Room;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class BookingService
{
    public function create(User $user, array $data): Booking
    {
        return DB::transaction(function () use ($user, $data) {
            $room = Room::lockForUpdate()->findOrFail($data['room_id']);
            $hotel = $room->hotel()->lockForUpdate()->firstOrFail();
            abort_unless($room->is_active && $hotel->is_active, 409, 'Unavailable');
            if ($data['guests'] > $room->max_guests) {
                throw ValidationException::withMessages(['guests' => "Maximum guests: {$room->max_guests}"]);
            }
            $occupied = $room->bookings()
                ->whereIn('status', ['booked', 'checked_in'])
                ->where('check_in', '<', $data['check_out'])
                ->where('check_out', '>', $data['check_in'])
                ->count();
            abort_if($occupied >= $room->quantity, 409, 'Sold out');
            $nights = (int) CarbonImmutable::parse($data['check_in'])->diffInDays($data['check_out']);
            $cents = (int) str_replace('.', '', $room->price_usd);
            $total = round($cents * $nights * (100 - $hotel->discount_percent) / 100);
            abort_if($total > 999999999999, 422, 'Total exceeds supported amount.');

            return $user->bookings()->create([
                'code' => Str::upper(Str::random(12)),
                'room_id' => $room->id,
                'check_in' => $data['check_in'],
                'check_out' => $data['check_out'],
                'guests' => $data['guests'],
                'note' => $data['note'] ?? null,
                'total_usd' => $total / 100,
                'status' => 'booked',
                'payment_status' => 'unpaid',
            ]);
        }, 3);
    }

    public function change(int $id, array $data, ?User $owner = null): Booking
    {
        return DB::transaction(function () use ($id, $data, $owner) {
            $booking = ($owner ? $owner->bookings() : Booking::query())->lockForUpdate()->findOrFail($id);
            $allowed = ['booked' => ['cancelled', 'checked_in'], 'checked_in' => ['completed']];
            if (isset($data['status']) && ! in_array($data['status'], $allowed[$booking->status] ?? [], true)) {
                throw ValidationException::withMessages(['status' => 'Invalid booking transition.']);
            }
            if (isset($data['payment_status']) && ($data['status'] ?? $booking->status) === 'cancelled') {
                throw ValidationException::withMessages(['payment_status' => 'Cancelled booking.']);
            }
            $booking->update($data);

            return $booking->load('room.hotel');
        });
    }
}
