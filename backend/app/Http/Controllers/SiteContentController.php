<?php

namespace App\Http\Controllers;

use App\Models\SiteContent;

class SiteContentController extends ReadController
{
    public function query()
    {
        return SiteContent::query()->orderBy('id');
    }
}
