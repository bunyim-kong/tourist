<?php

namespace App\Http\Controllers;

use App\Models\Place;

class PlaceController extends ReadController
{
    public function query()
    {
        return Place::query()->orderByDesc('is_popular')->orderBy('id');
    }
}
