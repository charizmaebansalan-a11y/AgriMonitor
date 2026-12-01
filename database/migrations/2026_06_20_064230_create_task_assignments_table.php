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
    Schema::create('task_assignments', function (Blueprint $table) {
        $table->id();

        $table->foreignId('task_id')
            ->constrained('production_tasks')
            ->cascadeOnDelete();

        $table->foreignId('user_id')
            ->constrained('users')
            ->cascadeOnDelete();

        // ASSIGNMENT STATUS (IMPORTANT FOR STAFF DASHBOARD)
        $table->string('status')->default('pending');
        // pending, accepted, completed

        // TIMELINE
        $table->timestamp('assigned_at')->nullable();
        $table->timestamp('completed_at')->nullable();

        // STAFF NOTES
        $table->text('remarks')->nullable();

        $table->timestamps();

        $table->index(['user_id', 'status']);
    });
}
};