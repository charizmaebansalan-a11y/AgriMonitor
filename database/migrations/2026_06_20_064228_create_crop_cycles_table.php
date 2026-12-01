<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('crop_cycles', function (Blueprint $table) {
        $table->id();

        // LINK TO CROP
        $table->foreignId('crop_id')
            ->constrained('crops')
            ->cascadeOnDelete();

        // CYCLE IDENTIFIER (VERY IMPORTANT FOR SEASONS)
        $table->string('cycle_name')->nullable();
        // example: Durian 2026 Season 1

        // PLANTING STAGE
        $table->date('planting_date')->nullable();

        // EXPECTED HARVEST (for planning)
        $table->date('expected_harvest_date')->nullable();

        // ACTUAL HARVEST (REAL DATA)
        $table->date('actual_harvest_date')->nullable();

        // STATUS FLOW
        $table->string('status')->default('planted');
        // planted, growing, harvested, closed

        // LOCATION (optional for future geotag feature)
        $table->string('location')->nullable();

        // CREATED BY (department head or system encoder)
        $table->foreignId('created_by')
            ->nullable()
            ->constrained('users')
            ->nullOnDelete();

        $table->timestamps();

        $table->index(['crop_id', 'status']);
    });
}
};