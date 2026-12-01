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
    Schema::create('forecast_results', function (Blueprint $table) {
        $table->id();

        // CROP
        $table->foreignId('crop_id')
            ->constrained('crops')
            ->cascadeOnDelete();

        // FORECAST TYPE
        $table->string('forecast_type');
        // sma_yield, sma_price

        // PERIOD
        $table->string('month');
        $table->integer('year');

        // VALUES
        $table->decimal('forecast_value', 12, 2);

        // ACTUAL VALUE (for evaluation later)
        $table->decimal('actual_value', 12, 2)->nullable();

        // ERROR METRICS (panel requirement: evaluation)
        $table->decimal('error_margin', 12, 2)->nullable();

        // GENERATED FROM
        $table->string('model')->default('SMA');

        $table->foreignId('generated_by')
            ->constrained('users')
            ->cascadeOnDelete();

        $table->timestamps();

        $table->index(['crop_id', 'month', 'year']);
    });
}
};