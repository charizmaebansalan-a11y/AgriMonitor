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
    Schema::create('production_tasks', function (Blueprint $table) {
        $table->id();

        // OPTIONAL LINK (task can be crop-based)
        $table->foreignId('crop_id')
            ->nullable()
            ->constrained('crops')
            ->nullOnDelete();

        $table->foreignId('crop_cycle_id')
            ->nullable()
            ->constrained('crop_cycles')
            ->nullOnDelete();

        // TASK INFO
        $table->string('title');
        $table->text('description')->nullable();

        // TASK TYPE
        $table->string('task_type');
        // planting, harvest, mortality_check, inventory_check

        // PRIORITY
        $table->string('priority')->default('normal');
        // low, normal, high, urgent

        // STATUS OF TASK (NOT YET ASSIGNED TO USER)
        $table->string('status')->default('open');
        // open, in_progress, closed

        // SCHEDULE
        $table->date('due_date')->nullable();

        $table->foreignId('created_by')
            ->constrained('users')
            ->cascadeOnDelete();

        $table->timestamps();
    });
}
};
