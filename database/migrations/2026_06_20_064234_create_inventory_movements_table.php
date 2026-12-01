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
    Schema::create('inventory_movements', function (Blueprint $table) {
        $table->id();

        // CROP
        $table->foreignId('crop_id')
            ->constrained('crops')
            ->cascadeOnDelete();

        // MOVEMENT TYPE
        $table->string('movement_type');
        // in, out, adjustment, return, sale

        // QUANTITY
        $table->decimal('quantity', 12, 2);

        // UNIT
        $table->string('unit');

        // RELATED ENTRY (OPTIONAL LINK TO production_entries)
        $table->foreignId('production_entry_id')
            ->nullable()
            ->constrained('production_entries')
            ->nullOnDelete();

        // WHO RECORDED IT
        $table->foreignId('recorded_by')
            ->constrained('users')
            ->cascadeOnDelete();

        // DATE
        $table->date('movement_date');

        // REMARKS
        $table->text('remarks')->nullable();

        $table->timestamps();

        $table->index(['crop_id', 'movement_type']);
    });
}
};