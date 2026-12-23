<?php

namespace App\Http\Controllers;

use App\Models\Faq;

class FaqController extends ReadController
{
    public function query()
    {
        return Faq::query()->orderBy('sort_order')->orderBy('id');
    }
}
