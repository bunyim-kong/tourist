<?php

namespace Tests\Feature;

use App\Models\HeroSlide;
use App\Models\Hotel;
use App\Models\Place;
use App\Models\Province;
use Database\Seeders\TourismSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TourismSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_import_preserves_edits_and_links_every_image_and_room(): void
    {
        if (! is_file(base_path('../legacy/index.html'))) {
            $this->markTestSkipped('Requires the legacy site checkout.');
        }

        $disk = Storage::fake('public');
        $this->seed(TourismSeeder::class);
        $this->assertDatabaseCount('faqs', 5);
        $this->assertDatabaseCount('partners', 6);
        $this->assertDatabaseCount('site_contents', 96);
        $this->assertDatabaseCount('hotel_images', 14);
        $this->getJson('/api/content')->assertOk()->assertJsonCount(94, 'hotels')->assertJsonCount(4, 'hero_slides');
        $this->app['db']->table('faqs')->delete();
        $slide = HeroSlide::first();
        $slide->update(['title_km' => 'Edited']);
        $hotel = Hotel::whereSlug('siem-reap-angkor-leap-hotel')->sole();
        $this->assertFalse($hotel->is_active);
        $this->assertSame('150.00', $hotel->rooms()->sole()->price_usd);
        $hotel->rooms()->update(['price_usd' => 29]);
        $this->seed(TourismSeeder::class);
        $this->assertDatabaseCount('faqs', 0);
        $this->assertSame('Edited', $slide->refresh()->title_km);
        $this->assertSame('29.00', $hotel->rooms()->sole()->price_usd);

        foreach (['provinces' => 24, 'places' => 147, 'hotels' => 117, 'rooms' => 117, 'hero_slides' => 4] as $table => $count) {
            $this->assertDatabaseCount($table, $count);
        }

        $this->assertSame(117, Hotel::has('rooms', '=', 1)->count());
        $this->assertSame(12, Place::where('is_popular', true)->count());
        $this->assertSame(7, Place::where('rating', '>', 0)->count());
        foreach ([Province::class, Place::class, Hotel::class, HeroSlide::class] as $model) {
            foreach ($model::pluck('image') as $path) {
                $disk->assertExists($path);
                $this->assertSame(hash_file('sha256', base_path('../'.$path)), hash_file('sha256', $disk->path($path)));
            }
        }
    }
}
