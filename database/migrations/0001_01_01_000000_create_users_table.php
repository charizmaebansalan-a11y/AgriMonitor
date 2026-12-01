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
    Schema::create('users', function (Blueprint $table) {
        $table->id();

        // ROLE SYSTEM
        $table->foreignId('role_id')
            ->constrained('roles')
            ->cascadeOnDelete();

        // BASIC INFO
        $table->string('name'); 
        $table->string('email')->unique()->nullable();

        // LOGIN
        $table->string('password');

        // DEPARTMENT CONTROL (VERY IMPORTANT FOR YOUR RULES)
        $table->string('department')->nullable();
        // crops_department, business_office, administration

        // ACCOUNT CONTROL
        $table->boolean('is_active')->default(true);

        // OPTIONAL: for temporary password logic later (panel concern-safe)
        $table->timestamp('password_changed_at')->nullable();

        $table->rememberToken();
        $table->timestamps();
    });
}
};
