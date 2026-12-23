<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'hotel_id',
    'path',
    'sort_order',
])]
class HotelImage extends Model
{
    public function hotel(): BelongsTo
    {
        return $this->belongsTo(Hotel::class);
    }
}
