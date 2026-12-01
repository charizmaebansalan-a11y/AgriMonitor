<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RolesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
{
    DB::table('roles')->insert([
        ['name' => 'director', 'description' => 'System Director'],
        ['name' => 'department_head', 'description' => 'Department Head'],
        ['name' => 'staff', 'description' => 'Staff User'],
    ]);
    }
}
