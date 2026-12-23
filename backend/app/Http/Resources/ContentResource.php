<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ContentResource extends JsonResource
{
    public static $wrap = null;

    public function toArray(Request $request): array
    {
        return array_diff_key(parent::toArray($request), array_flip(['created_at', 'updated_at']));
    }
}
