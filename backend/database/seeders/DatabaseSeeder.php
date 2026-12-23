<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->admin();
        if (is_file(base_path('../legacy/index.html'))) {
            $this->call(TourismSeeder::class);
        }
    }

    private function admin(): void
    {
        $email = config('admin.email');
        $password = config('admin.password');

        if (! filter_var($email, FILTER_VALIDATE_EMAIL) || blank($password)) {
            throw new RuntimeException('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.');
        }

        $admin = User::firstOrNew(['email' => $email]);
        if ($admin->exists) {
            if ($admin->role !== 'admin') {
                throw new RuntimeException('ADMIN_EMAIL belongs to a non-admin account.');
            }

            return;
        }

        $admin->name = 'Administrator';
        $admin->role = 'admin';
        $admin->password = $password;
        $admin->save();
    }
}
