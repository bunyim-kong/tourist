<?php

namespace Tests\Feature;

use App\Models\Province;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use RuntimeException;
use Tests\TestCase;

class TourismTest extends TestCase
{
    use RefreshDatabase;

    public function test_booking_defaults_and_relationships(): void
    {
        $details = ['slug' => 'test', 'name_km' => 'សាកល្បង', 'description_km' => 'test', 'image' => 'test.jpg'];
        $province = Province::create($details);
        $hotel = $province->hotels()->create($details);
        $room = $hotel->rooms()->create([
            'name_km' => 'បន្ទប់', 'price_usd' => 25, 'quantity' => 1, 'max_guests' => 2,
        ]);
        $user = User::factory()->create();
        $booking = $user->bookings()->create([
            'room_id' => $room->id, 'code' => 'TEST', 'guests' => 1,
            'check_in' => today(), 'check_out' => today()->addDay(), 'total_usd' => 25,
        ])->refresh();

        $this->assertSame('booked', $booking->status);
        $this->assertSame('unpaid', $booking->payment_status);
        $this->assertTrue($booking->user->is($user));
        $this->assertTrue($booking->room->hotel->province->is($province));
        $this->assertTrue($room->bookings()->sole()->is($booking));
    }

    public function test_admin_is_seeded_once_with_hashed_password(): void
    {
        config(['admin.email' => 'admin@example.test', 'admin.password' => 'test-password']);
        $this->seed();
        $this->seed();
        $user = User::sole();
        $this->assertSame('admin', $user->role);
        $this->assertTrue(Hash::check('test-password', $user->password));
    }

    public function test_role_is_protected_and_seeding_cannot_promote_a_customer(): void
    {
        $user = User::create(['name' => 'Test', 'email' => 'test@example.test', 'password' => 'test-password', 'role' => 'admin']);
        $this->assertSame('user', $user->refresh()->role);
        config(['admin.email' => $user->email, 'admin.password' => 'test-password']);
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('non-admin');
        $this->seed();
    }

    public function test_session_endpoint_requires_login_and_supports_frontend_credentials(): void
    {
        $this->getJson('/api/user')->assertUnauthorized();
        $user = User::factory()->create();
        $this->actingAs($user, 'web')->getJson('/api/user', ['Origin' => 'http://localhost:3000'])
            ->assertOk()->assertJsonPath('id', $user->id)
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:3000')
            ->assertHeader('Access-Control-Allow-Credentials', 'true');
    }
}
