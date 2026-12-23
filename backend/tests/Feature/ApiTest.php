<?php

namespace Tests\Feature;

use App\Models\Province;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => 'admin']);
    }

    public function test_contact_inbox_is_private(): void
    {
        $this->postJson('/api/contact', ['name' => 'Guest', 'email' => 'guest@example.com', 'message' => 'Help'])->assertNoContent();
        $this->actingAs(User::factory()->create())->getJson('/api/admin/messages')->assertForbidden();
        $id = $this->actingAs($this->admin())->getJson('/api/admin/messages')->assertJsonPath('0.message', 'Help')->json('0.id');
        $this->deleteJson('/api/admin/messages/'.$id)->assertNoContent();
        $this->assertDatabaseCount('contact_messages', 0);
    }

    private function inventory(): Room
    {
        $attrs = ['name_km' => 'ទីក្រុង', 'slug' => 'city', 'description_km' => 'City', 'image' => 'city.jpg'];
        $province = Province::create($attrs);
        $hotel = $province->hotels()->create($attrs + ['discount_percent' => 20]);

        return $hotel->rooms()->create(['name_km' => 'បន្ទប់', 'price_usd' => '25.25', 'quantity' => 1, 'max_guests' => 2]);
    }

    private function stay(Room $room): array
    {
        return ['room_id' => $room->id, 'guests' => 2, 'check_in' => today()->toDateString(), 'check_out' => today()->addDays(2)->toDateString(), 'total_usd' => 1, 'payment_status' => 'paid'];
    }

    public function test_spa_registration_login_logout_and_role_protection(): void
    {
        $this->withHeaders(['Origin' => 'http://localhost:3000']);
        $this->get('/sanctum/csrf-cookie')->assertNoContent()->assertCookie('XSRF-TOKEN')->assertHeader('Access-Control-Allow-Credentials', 'true');
        $user = ['name' => 'Guest', 'email' => 'guest@example.test', 'password' => 'long password', 'password_confirmation' => 'long password'];
        $this->postJson('/api/register', $user + ['role' => 'admin'])->assertUnprocessable();
        $this->postJson('/api/register', $user)->assertCreated()->assertJsonPath('role', 'user')->assertJsonMissingPath('password');
        $this->getJson('/api/content')->assertJsonPath('user.email', $user['email']);
        $this->postJson('/api/logout')->assertNoContent();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/me')->assertUnauthorized();
        $this->postJson('/api/login', ['email' => $user['email'], 'password' => 'bad'])->assertUnprocessable();
        $this->postJson('/api/login', $user)->assertOk()->assertJsonPath('role', 'user');
    }

    public function test_booking_overlap_dates_capacity_owner_and_price(): void
    {
        $room = $this->inventory();
        $data = $this->stay($room);
        $this->postJson('/api/bookings', $data)->assertUnauthorized();
        $guest = User::factory()->create();
        $this->actingAs($guest);
        foreach ([['guests' => 3], ['check_in' => today()->subDay()->toDateString()], ['check_out' => $data['check_in']]] as $bad) {
            $this->postJson('/api/bookings', $bad + $data)->assertUnprocessable();
        }
        $id = $this->postJson('/api/bookings', $data)->assertCreated()->assertJsonPath('status', 'booked')->assertJsonPath('payment_status', 'unpaid')->assertJsonPath('total_usd', '40.40')->assertJsonPath('check_in', $data['check_in'])->json('id');
        $this->postJson('/api/bookings', ['check_in' => today()->addDay()->toDateString()] + $data)->assertConflict();
        $this->postJson('/api/bookings', ['check_in' => $data['check_out'], 'check_out' => today()->addDays(4)->toDateString()] + $data)->assertCreated();
        $this->actingAs(User::factory()->create())->getJson('/api/bookings')->assertExactJson([]);
        $this->patchJson("/api/bookings/$id/cancel")->assertNotFound();
        $this->actingAs($guest)->patchJson("/api/bookings/$id/cancel")->assertOk()->assertJsonPath('status', 'cancelled');
        $this->postJson('/api/bookings', $data)->assertCreated();
        $this->assertDatabaseCount('bookings', 3);
    }

    public function test_admin_check_in_payment_and_preservation_of_history(): void
    {
        $room = $this->inventory();
        $stay = $this->stay($room);
        $id = $this->actingAs(User::factory()->create())->postJson('/api/bookings', $stay)->assertCreated()->json('id');
        $this->actingAs($this->admin())->getJson('/api/admin/bookings?status=booked')->assertJsonPath('0.id', $id);
        $path = "/api/admin/bookings/$id";
        $this->patchJson($path, ['status' => 'completed'])->assertUnprocessable();
        $this->patchJson($path, ['status' => 'checked_in'])->assertOk();
        $this->postJson('/api/bookings', $stay)->assertConflict();
        $this->patchJson($path, ['status' => 'cancelled'])->assertUnprocessable();
        $this->patchJson($path, ['payment_status' => 'paid'])->assertOk();
        $this->patchJson($path, ['status' => 'completed'])->assertOk();
        $this->assertDatabaseHas('bookings', ['id' => $id, 'status' => 'completed', 'payment_status' => 'paid']);
        $this->deleteJson('/api/admin/rooms/'.$room->id)->assertJsonPath('deactivated', true);
        $this->postJson('/api/bookings', $stay)->assertConflict();
        $this->getJson('/api/content')->assertJsonCount(0, 'hotels.0.rooms');
        $this->deleteJson('/api/admin/hotels/'.$room->hotel_id)->assertJsonPath('deactivated', true);
        $this->getJson('/api/hotels/city')->assertNotFound();
        $this->getJson('/api/content')->assertJsonCount(0, 'hotels');
        $this->assertDatabaseCount('bookings', 1);
    }

    public function test_last_room_and_disabling_inventory(): void
    {
        $room = $this->inventory();
        $room->update(['quantity' => 2]);
        $this->actingAs(User::factory()->create());
        $data = $this->stay($room);
        $this->postJson('/api/bookings', $data)->assertCreated();
        $this->postJson('/api/bookings', $data)->assertCreated();
        $this->postJson('/api/bookings', $data)->assertConflict();
        $room->hotel->update(['is_active' => false]);
        $this->postJson('/api/bookings', ['check_in' => $data['check_out'], 'check_out' => today()->addDays(3)->toDateString()] + $data)->assertConflict();
        $this->assertDatabaseCount('bookings', 2);
    }

    public function test_admin_crud_uploads_and_public_reads(): void
    {
        Storage::fake('public');
        $this->getJson('/api/admin/dashboard')->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        foreach (['dashboard', 'bookings', 'provinces', 'hotels', 'places', 'rooms', 'hero-slides', 'hotel-images', 'faqs', 'partners', 'site-contents'] as $k) {
            $this->getJson('/api/admin/'.$k)->assertForbidden();
        }
        $this->postJson('/api/admin/provinces', [])->assertForbidden();
        $this->actingAs($this->admin())->getJson('/api/admin/dashboard')->assertOk();
        $file = fn () => UploadedFile::fake()->createWithContent('image.png', base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIW2P4//8/AwAI/AL+KDvqcAAAAABJRU5ErkJggg=='));
        $base = ['slug' => 'new', 'name_km' => 'New', 'description_km' => 'Details'];
        $this->postJson('/api/admin/provinces', $base + ['image' => UploadedFile::fake()->create('bad.gif', 1, 'image/gif')])->assertUnprocessable();
        $this->postJson('/api/admin/provinces', $base + ['image' => $file()->size(4100)])->assertUnprocessable();
        $created = [];
        foreach (['provinces', 'hotels', 'rooms', 'places', 'hotel-images', 'hero-slides', 'faqs', 'partners', 'site-contents'] as $key) {
            $path = '/api/admin/'.$key;
            $payload = match ($key) {
                'provinces' => $base + ['image' => $file()],
                'hotels','places' => $base + ['province_id' => $created['provinces'], 'image' => $file()],
                'rooms' => ['hotel_id' => $created['hotels'], 'price_usd' => 33, 'quantity' => 2, 'max_guests' => 2, 'name_km' => 'Standard'],
                'hotel-images' => ['hotel_id' => $created['hotels'], 'path' => $file()],
                'hero-slides' => ['title_km' => 'Title', 'text_km' => 'Text', 'image' => $file(), 'link' => '/provinces/new'],
                'faqs' => ['question_km' => 'Q', 'answer_km' => 'A'],
                'partners' => ['name' => 'Partner', 'image' => $file()],
                'site-contents' => ['key' => 'intro', 'value_km' => 'Text']
            };
            $result = $this->postJson($path, $payload)->assertCreated();
            $id = $created[$key] = $result->json('id');
            if (isset($payload['image']) || isset($payload['path'])) {
                Storage::disk('public')->assertExists($result->json('image') ?? $result->json('path'));
            }
            $this->getJson("$path/$id")->assertOk();
            $attribute = match ($key) {
                'hero-slides' => 'title_km','faqs' => 'question_km','partners' => 'name','site-contents' => 'value_km','hotel-images' => 'sort_order',default => 'name_km'
            };
            $value = $attribute === 'sort_order' ? 2 : 'Changed';
            $this->postJson("$path/$id", ['_method' => 'PATCH', $attribute => $value])->assertOk()->assertJsonPath($attribute, $value);
            $this->assertDatabaseHas(str_replace('-', '_', $key), ['id' => $id, $attribute => $value]);
        }
        $this->getJson('/api/content')->assertOk()->assertJsonPath('hotels.0.rooms.0.name_km', 'Changed')->assertJsonPath('site_contents.0.value_km', 'Changed')->assertJsonCount(1, 'hotels.0.images');
        foreach (['provinces', 'places', 'hotels'] as $type) {
            $this->getJson("/api/$type/new")->assertOk()->assertJsonPath('name_km', 'Changed');
        }
        $this->getJson('/api/hotels?province=new&min_price=30&max_price=34')->assertJsonCount(1, 'data');
        $this->getJson('/api/hotels?min_price=35')->assertJsonCount(0, 'data');
        $this->deleteJson('/api/admin/provinces/'.$created['provinces'])->assertUnprocessable();
        foreach (array_reverse($created, true) as $key => $id) {
            $this->deleteJson("/api/admin/$key/$id")->assertNoContent();
        }
    }
}
