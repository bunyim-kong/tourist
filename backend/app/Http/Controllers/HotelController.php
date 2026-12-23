<?php

namespace App\Http\Controllers;

use App\Models\Hotel;

class HotelController extends ReadController
{
    public function query()
    {
        return Hotel::query()->where('is_active', true)->with(['images', 'rooms' => fn ($q) => $q->where('is_active', true)->orderBy('price_usd')])->orderBy('id');
    }
}
