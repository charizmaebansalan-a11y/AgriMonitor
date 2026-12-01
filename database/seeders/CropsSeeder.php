<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CropsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
{
    DB::table('crops')->insert([
        // FRUITS
        ['name' => 'Durian', 'category' => 'fruits', 'unit' => 'kg'],
        ['name' => 'Rambutan', 'category' => 'fruits', 'unit' => 'kg'],
        ['name' => 'Lanzones', 'category' => 'fruits', 'unit' => 'kg'],
        ['name' => 'Mangosteen', 'category' => 'fruits', 'unit' => 'kg'],
        ['name' => 'Coconut', 'category' => 'fruits', 'unit' => 'kg'],

        // VEGETABLES
        ['name' => 'Kalabasa', 'category' => 'vegetables', 'unit' => 'kg'],
        ['name' => 'Eggplant', 'category' => 'vegetables', 'unit' => 'kg'],
        ['name' => 'Okra', 'category' => 'vegetables', 'unit' => 'kg'],
        ['name' => 'String Beans', 'category' => 'vegetables', 'unit' => 'kg'],
        ['name' => 'Wing Beans', 'category' => 'vegetables', 'unit' => 'kg'],
        ['name' => 'Ampalaya', 'category' => 'vegetables', 'unit' => 'kg'],
        ['name' => 'Upo', 'category' => 'vegetables', 'unit' => 'kg'],
        ['name' => 'Pepino', 'category' => 'vegetables', 'unit' => 'kg'],
        ['name' => 'Patola', 'category' => 'vegetables', 'unit' => 'kg'],
        ['name' => 'Patani', 'category' => 'vegetables', 'unit' => 'kg'],

        // SEEDLINGS
        ['name' => 'Calamansi', 'category' => 'seedlings', 'unit' => 'pcs'],
        ['name' => 'Pepper', 'category' => 'seedlings', 'unit' => 'pcs'],
        ['name' => 'Coconut Seedling', 'category' => 'seedlings', 'unit' => 'pcs'],
        ['name' => 'Tugas', 'category' => 'seedlings', 'unit' => 'pcs'],
        ['name' => 'Lawaan', 'category' => 'seedlings', 'unit' => 'pcs'],

        // ORGANIC
        ['name' => 'Compost', 'category' => 'organic', 'unit' => 'kg'],
        ['name' => 'Fertilizer', 'category' => 'organic', 'unit' => 'kg'],

        // RUBBER
        ['name' => 'Rubber', 'category' => 'rubber', 'unit' => 'kg'],

        // FORAGE CROPS
        ['name' => 'Indigo', 'category' => 'forage', 'unit' => 'kg'],
        ['name' => 'Flemingia', 'category' => 'forage', 'unit' => 'kg'],
        ['name' => 'Calliandra', 'category' => 'forage', 'unit' => 'kg'],
        ['name' => 'Ipil-ipil', 'category' => 'forage', 'unit' => 'kg'],
    ]);
}
    }
