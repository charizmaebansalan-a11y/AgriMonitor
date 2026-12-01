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
    Schema::create('crop_pricing', function (Blueprint $table) {
        $table->id();

        // CROP
        $table->foreignId('crop_id')
            ->constrained('crops')
            ->cascadeOnDelete();

        // PRICE PERIOD (VERY IMPORTANT FOR ANALYTICS)
        $table->string('month'); 
        $table->integer('year');

        // PRICE PER UNIT
        $table->decimal('price_per_unit', 12, 2);

        // UNIT (kg / pcs)
        $table->string('unit');

        // REMARKS (FOR PANEL QUESTIONS)
        $table->text('remarks')->nullable();
        // example: "Price dropped due to oversupply"

        // ENCODED BY (BUSINESS OFFICE HEAD usually)
        $table->foreignId('encoded_by')
            ->constrained('users')
            ->cascadeOnDelete();

        $table->timestamps();

        $table->index(['crop_id', 'month', 'year']);
    });
}
};