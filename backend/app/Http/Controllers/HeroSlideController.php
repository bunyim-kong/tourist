<?php

namespace App\Http\Controllers;

use App\Models\HeroSlide;

class HeroSlideController extends ReadController
{
    public function query()
    {
        return HeroSlide::query()->where('is_active', true)->orderBy('sort_order')->orderBy('id');
    }
}
