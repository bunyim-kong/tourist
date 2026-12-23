<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rooms', fn (Blueprint $table) => $table->boolean('is_active')->default(true));
        Schema::create('seed_history', fn (Blueprint $table) => $table->string('source')->primary());
    }

    public function down(): void
    {
        Schema::dropIfExists('seed_history');
        Schema::table('rooms', fn (Blueprint $table) => $table->dropColumn('is_active'));
    }
};
