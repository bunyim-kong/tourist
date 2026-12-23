<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'province_id',
    'slug',
    'name_km',
    'name_en',
    'description_km',
    'description_en',
    'image',
    'is_popular',
    'rating',
])]
class Place extends Model
{
    protected function casts(): array
    {
        return [
            'is_popular' => 'boolean',
            'rating' => 'decimal:2',
        ];
    }

    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class);
    }
}
