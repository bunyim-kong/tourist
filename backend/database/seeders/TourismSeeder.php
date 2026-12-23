<?php

namespace Database\Seeders;

use App\Models\HeroSlide;
use App\Models\Hotel;
use App\Models\Place;
use App\Models\Province;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class TourismSeeder extends Seeder
{
    public function run(): void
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
            $file = $row['image'];
            $destination = 'legacy/'.$file;
            $rows[$index]['image'] = $destination;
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
