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
    Schema::create('production_entries', function (Blueprint $table) {
        $table->id();

        // RELATIONSHIPS
        $table->foreignId('crop_id')
            ->constrained('crops')
            ->cascadeOnDelete();

        $table->foreignId('crop_cycle_id')
            ->nullable()
            ->constrained('crop_cycles')
            ->nullOnDelete();

        // ENTRY TYPE (VERY IMPORTANT)
        $table->string('entry_type');
        // planting, harvest, mortality, in_stock, out_stock, sales

        // QUANTITY
        $table->decimal('quantity', 12, 2);

        // UNIT (kg / pcs)
        $table->string('unit');

        // FINANCIAL DATA (FOR VALUE PER KILO REQUIREMENT)
        $table->decimal('price_per_unit', 12, 2)->nullable();
        $table->decimal('total_value', 12, 2)->nullable();

        // FOR MORTALITY
        $table->string('cause')->nullable();

        // WHO ENCODED
        $table->foreignId('encoded_by')
            ->constrained('users')
            ->cascadeOnDelete();

        // APPROVAL SYSTEM (HEAD VALIDATION)
        $table->foreignId('approved_by')
            ->nullable()
            ->constrained('users')
            ->nullOnDelete();

        $table->string('status')->default('pending');
        // pending, approved, rejected

        // DATE OF ENTRY
        $table->date('entry_date');

        // REMARKS (your panel requirement: explanation, price changes, anomalies)
        $table->text('remarks')->nullable();

        $table->timestamps();

        $table->index(['crop_id', 'entry_type']);
        $table->index(['status']);
        $table->index(['entry_date']);
    });
}
};