<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('provinces', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name_km');
            $table->string('name_en')->nullable();
            $table->text('description_km');
            $table->text('description_en')->nullable();
            $table->string('image');
            $table->timestamps();
        });

        Schema::create('places', function (Blueprint $table) {
            $table->id();
            $table->foreignId('province_id')->constrained()->restrictOnDelete();
            $table->string('slug')->unique();
            $table->string('name_km');
            $table->string('name_en')->nullable();
            $table->text('description_km');
            $table->text('description_en')->nullable();
            $table->string('image');
            $table->boolean('is_popular')->default(false);
            $table->decimal('rating', 3, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('hotels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('province_id')->constrained()->restrictOnDelete();
            $table->string('slug')->unique();
            $table->string('name_km');
            $table->string('name_en')->nullable();
            $table->text('description_km');
            $table->text('description_en')->nullable();
            $table->string('image');
            $table->unsignedTinyInteger('discount_percent')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('hotel_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hotel_id')->constrained()->cascadeOnDelete();
            $table->string('path');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hotel_id')->constrained()->restrictOnDelete();
            $table->string('name_km');
            $table->string('name_en')->nullable();
            $table->decimal('price_usd', 12, 2);
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('max_guests');
            $table->timestamps();
        });

        Schema::create('hero_slides', function (Blueprint $table) {
            $table->id();
            $table->string('image');
            $table->foreignId('province_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title_km');
            $table->string('title_en')->nullable();
            $table->text('text_km');
            $table->text('text_en')->nullable();
            $table->string('link')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->foreignId('room_id')->constrained()->restrictOnDelete();
            $table->date('check_in');
            $table->date('check_out');
            $table->unsignedInteger('guests');
            $table->decimal('total_usd', 12, 2);
            $table->enum('status', ['booked', 'checked_in', 'completed', 'cancelled'])->default('booked');
            $table->enum('payment_status', ['unpaid', 'paid'])->default('unpaid');
            $table->text('note')->nullable();
            $table->timestamps();

            $table->index(['room_id', 'status', 'check_in', 'check_out']);
        });

        Schema::create('faqs', function (Blueprint $table) {
            $table->id();
            $table->text('question_km');
            $table->text('question_en')->nullable();
            $table->text('answer_km');
            $table->text('answer_en')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('partners', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('image');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('site_contents', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value_km');
            $table->text('value_en')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_contents');
        Schema::dropIfExists('partners');
        Schema::dropIfExists('faqs');
        Schema::dropIfExists('bookings');
        Schema::dropIfExists('hero_slides');
        Schema::dropIfExists('rooms');
        Schema::dropIfExists('hotel_images');
        Schema::dropIfExists('hotels');
        Schema::dropIfExists('places');
        Schema::dropIfExists('provinces');
    }
};
