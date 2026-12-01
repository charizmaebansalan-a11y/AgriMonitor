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
    Schema::create('crops', function (Blueprint $table) {
        $table->id();

        // MAIN IDENTIFIER
        $table->string('name');

        // CATEGORY (panel-required classification)
        $table->string('category');
        // fruits, vegetables, seedlings, seeds, organic, forage, rubber

        // UNIT DEFAULT (important for consistency)
        $table->string('unit')->default('kg');
        // kg = fruits/vegetables
        // pcs = seedlings/seeds

        // STATUS CONTROL
        $table->boolean('is_active')->default(true);

        $table->timestamps();

        // prevents duplicates like "Durian" repeated
        $table->unique(['name', 'category']);
    });
}
};