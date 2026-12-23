<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\HeroSlide;
use App\Models\Hotel;
use App\Models\HotelImage;
use App\Models\Partner;
use App\Models\Place;
use App\Models\Province;
use App\Models\SiteContent;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class TourismSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            if (DB::table('seed_history')->insertOrIgnore(['source' => 'tourism-v1'])) {
                $this->catalog();
            }
            if (DB::table('seed_history')->insertOrIgnore(['source' => 'site-v1'])) {
                $this->site();
            }
        });
    }

    private function site(): void
    {
        foreach ($this->load('faqs') as $row) {
            Faq::firstOrCreate(['question_km' => $row['question_km']], $row);
        }
        foreach ($this->load('partners') as $row) {
            Partner::firstOrCreate(['name' => $row['name']], $row);
        }
        foreach ($this->load('site') as $row) {
            SiteContent::firstOrCreate(['key' => $row['key']], $row);
        }
        foreach ($this->load('gallery') as $row) {
            $hotel = Hotel::whereSlug($row['hotel'])->first();
            if (! $hotel) {
                continue;
            }
            HotelImage::firstOrCreate(['hotel_id' => $hotel->id, 'path' => $row['path']], ['sort_order' => $row['sort_order']]);
        }
    }

    private function catalog(): void
    {
        $provinces = $this->load('provinces');
        $places = $this->load('places');
        $hotels = $this->load('hotels');
        $slides = $this->load('slides');

        DB::transaction(function () use ($provinces, $places, $hotels, $slides) {
            $ids = [];
            foreach ($provinces as $row) {
                $ids[$row['slug']] = Province::firstOrCreate(['slug' => $row['slug']], $row)->id;
            }

            foreach ($places as $row) {
                $row['province_id'] = $ids[$row['province']];
                unset($row['province']);
                Place::firstOrCreate(['slug' => $row['slug']], $row);
            }

            foreach ($hotels as $row) {
                $price = $row['price_usd'];
                $row['province_id'] = $ids[$row['province']];
                unset($row['province'], $row['price_usd']);
                $hotel = Hotel::firstOrCreate(['slug' => $row['slug']], $row);
                if ($hotel->wasRecentlyCreated) {
                    $hotel->rooms()->create([
                        'name_km' => 'បន្ទប់ស្តង់ដារ',
                        'name_en' => 'Standard room',
                        'price_usd' => $price,
                        'quantity' => 1,
                        'max_guests' => 2,
                    ]);
                }
            }

            foreach ($slides as $index => $row) {
                $row['province_id'] = $ids[$row['province']];
                unset($row['province']);
                $row['sort_order'] = $index + 1;
                HeroSlide::firstOrCreate(['image' => $row['image']], $row);
            }
        });
    }

    private function load(string $name): array
    {
        $json = file_get_contents(__DIR__."/data/{$name}.json");
        $rows = json_decode($json, true, flags: JSON_THROW_ON_ERROR);
        $disk = Storage::disk('public');

        foreach ($rows as $index => $row) {
            $key = match ($name) {
                'gallery' => 'path','site' => 'value_km',default => 'image'
            };
            if (! isset($row[$key])) {
                continue;
            }
            if ($name === 'site' && ! str_starts_with($row[$key], 'legacy/')) {
                continue;
            }
            $file = $name === 'site' ? substr($row[$key], 7) : $row[$key];
            $destination = 'legacy/'.$file;
            $rows[$index][$key] = $destination;
            if ($disk->exists($destination)) {
                continue;
            }

            $source = base_path('../legacy/'.$file);
            if (basename($file) !== $file || ! is_file($source)) {
                throw new RuntimeException("Missing legacy image: {$file}");
            }

            $stream = fopen($source, 'rb');
            try {
                if (! $disk->put($destination, $stream)) {
                    throw new RuntimeException("Could not copy {$file} to public storage.");
                }
            } finally {
                if (is_resource($stream)) {
                    fclose($stream);
                }
            }
        }

        return $rows;
    }
}
