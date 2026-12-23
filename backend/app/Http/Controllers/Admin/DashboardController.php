<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Faq;
use App\Models\HeroSlide;
use App\Models\Hotel;
use App\Models\HotelImage;
use App\Models\Partner;
use App\Models\Place;
use App\Models\Province;
use App\Models\Room;
use App\Models\SiteContent;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function __invoke()
    {
        return ['messages' => DB::table('contact_messages')->count(),
            'provinces' => Province::count(),
            'places' => Place::count(),
            'hotels' => Hotel::count(),
            'hero-slides' => HeroSlide::count(),
            'faqs' => Faq::count(),
            'partners' => Partner::count(),
            'site-contents' => SiteContent::count(),
            'rooms' => Room::count(),
            'hotel-images' => HotelImage::count(),
            'bookings' => Booking::count(),
        ];
    }
}
