<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers as Site;
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Support\Facades\Route;

Route::post('contact', [Site\ContactController::class, 'store'])->middleware('throttle:5,1');
Route::get('content', Site\ContentController::class);
Route::middleware(['throttle:10,1'])->group(function () {
    Route::post('register', [Site\AuthController::class, 'register']);
    Route::post('login', [Site\AuthController::class, 'login']);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::get('me', [Site\AuthController::class, 'me']);
    Route::get('user', [Site\AuthController::class, 'me']);
    Route::post('logout', [Site\AuthController::class, 'logout']);
    Route::get('bookings', [Site\BookingController::class, 'index']);
    Route::post('bookings', [Site\BookingController::class, 'store']);
    Route::patch('bookings/{id}/cancel', [Site\BookingController::class, 'cancel'])->whereNumber('id');
});
Route::get('provinces', [Site\ProvinceController::class, 'index']);
Route::get('provinces/{slug}', [Site\ProvinceController::class, 'show']);
Route::get('places', [Site\PlaceController::class, 'index']);
Route::get('places/{slug}', [Site\PlaceController::class, 'show']);
Route::get('hotels', [Site\HotelController::class, 'index']);
Route::get('hotels/{slug}', [Site\HotelController::class, 'show']);
Route::get('hero-slides', [Site\HeroSlideController::class, 'index']);
Route::get('faqs', [Site\FaqController::class, 'index']);
Route::get('partners', [Site\PartnerController::class, 'index']);
Route::get('site-contents', [Site\SiteContentController::class, 'index']);
Route::prefix('admin')->middleware(['auth:sanctum', EnsureAdmin::class])->group(function () {
    Route::get('messages', [Admin\ContactController::class, 'index']);
    Route::delete('messages/{id}', [Admin\ContactController::class, 'destroy'])->whereNumber('id');
    Route::get('dashboard', Admin\DashboardController::class);
    Route::get('bookings', [Admin\BookingController::class, 'index']);
    Route::patch('bookings/{id}', [Admin\BookingController::class, 'update'])->whereNumber('id');
    Route::apiResource('provinces', Admin\ProvinceController::class)->parameters(['provinces' => 'id']);
    Route::apiResource('places', Admin\PlaceController::class)->parameters(['places' => 'id']);
    Route::apiResource('hotels', Admin\HotelController::class)->parameters(['hotels' => 'id']);
    Route::apiResource('hero-slides', Admin\HeroSlideController::class)->parameters(['hero-slides' => 'id']);
    Route::apiResource('faqs', Admin\FaqController::class)->parameters(['faqs' => 'id']);
    Route::apiResource('partners', Admin\PartnerController::class)->parameters(['partners' => 'id']);
    Route::apiResource('site-contents', Admin\SiteContentController::class)->parameters(['site-contents' => 'id']);
    Route::apiResource('rooms', Admin\RoomController::class)->parameters(['rooms' => 'id']);
    Route::apiResource('hotel-images', Admin\HotelImageController::class)->parameters(['hotel-images' => 'id']);
});
