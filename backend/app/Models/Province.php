<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'slug',
    'name_km',
    'name_en',
    'description_km',
    'description_en',
    'image',
])]
class Province extends Model
{
    public function places(): HasMany
    {
        return $this->hasMany(Place::class);
    }

    public function hotels(): HasMany
    {
        return $this->hasMany(Hotel::class);
    }

    public function heroSlides(): HasMany
    {
        return $this->hasMany(HeroSlide::class);
    }
}
