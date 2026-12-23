<?php

namespace App\Http\Controllers;

use App\Models\Province;

class ProvinceController extends ReadController
{
    public function query()
    {
        return Province::query()->orderBy('id');
    }
}
