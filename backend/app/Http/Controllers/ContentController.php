<?php

namespace App\Http\Controllers;

use App\Http\Resources\ContentResource;
use Illuminate\Http\Request;

class ContentController extends Controller
{
    public function __invoke(Request $request)
    {
        $data = ['user' => $request->user('sanctum')];
        foreach ([ProvinceController::class, PlaceController::class, HotelController::class, HeroSlideController::class, FaqController::class, PartnerController::class, SiteContentController::class] as $class) {
            $query = app($class)->query();
            $data[$query->getModel()->getTable()] = ContentResource::collection($query->get());
        }

        return response()->json($data)->header('Cache-Control', 'private, no-store');
    }
}
