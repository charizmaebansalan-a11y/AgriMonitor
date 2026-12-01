<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UsersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
{
    DB::table('users')->insert([
        [
            'role_id' => 1,
            'name' => 'Jethro P. Adang',
            'department' => 'administration',
            'password' => bcrypt('password')
        ],
        [
            'role_id' => 2,
            'name' => 'Cherry J. Ogatis',
            'department' => 'business_office',
            'password' => bcrypt('password')
        ],
        [
            'role_id' => 2,
            'name' => 'Ian C. Ogatis',
            'department' => 'crops_department',
            'password' => bcrypt('password')
        ],
        [
            'role_id' => 3,
            'name' => 'Staff A',
            'department' => 'crops_department',
            'password' => bcrypt('password')
        ],
        [
            'role_id' => 3,
            'name' => 'Staff B',
            'department' => 'business_office',
            'password' => bcrypt('password')
        ],
    ]);
}
}
