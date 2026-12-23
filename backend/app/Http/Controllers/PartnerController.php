<?php

namespace App\Http\Controllers;

use App\Models\Partner;

class PartnerController extends ReadController
{
    public function query()
    {
        return Partner::query()->orderBy('sort_order')->orderBy('id');
    }
}
