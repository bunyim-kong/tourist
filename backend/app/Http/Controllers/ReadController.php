<?php

namespace App\Http\Controllers;

use App\Http\Resources\ContentResource;
use Illuminate\Http\Request;

abstract class ReadController extends Controller
{
    abstract public function query();

    public function index(Request $request)
    {
        $query = $this->query();
        if ($this instanceof HotelController || $this instanceof PlaceController) {
            if ($request->filled('province')) {
                $query->whereHas('province', fn ($q) => $q->where('slug', $request->query('province')));
            }
            if ($request->filled('province_id')) {
                $query->where('province_id', $request->integer('province_id'));
            }
        }
        if ($this instanceof HotelController && $request->hasAny(['min_price', 'max_price'])) {
            $request->validate(['min_price' => 'sometimes|numeric|min:0', 'max_price' => 'sometimes|numeric|min:0']);
            $query->whereHas('rooms', fn ($q) => $q->where('is_active', true)->whereRaw('round(price_usd * (100 - hotels.discount_percent) / 100.0, 2) between cast(? as decimal(12,2)) and cast(? as decimal(12,2))', [(float) $request->input('min_price', 0), (float) $request->input('max_price', 9999999999)]));
        }

        return ContentResource::collection($query->get());
    }

    public function show(string $slug)
    {
        return new ContentResource($this->query()->where('slug', $slug)->firstOrFail());
    }
}
