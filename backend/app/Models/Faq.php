<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'question_km',
    'question_en',
    'answer_km',
    'answer_en',
    'sort_order',
])]
class Faq extends Model {}
