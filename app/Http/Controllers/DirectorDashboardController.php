<?php

namespace App\Http\Controllers;

use App\Models\ProductionEntry;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DirectorDashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        $currentMonth = now()->month;
        $currentYear = now()->year;


        /*
        |--------------------------------------------------------------------------
        | DIRECTOR EXECUTIVE SUMMARY
        |--------------------------------------------------------------------------
        */

        $totalUsers = DB::table('users')
            ->count();


        /*
        |--------------------------------------------------------------------------
        | Planting Activities This Month
        |--------------------------------------------------------------------------
        */

        $plantingThisMonth = ProductionEntry::query()
            ->where(
                'status',
                'Validated'
            )
            ->where(
                'entry_type',
                'Planting'
            )
            ->whereMonth(
                'entry_date',
                $currentMonth
            )
            ->whereYear(
                'entry_date',
                $currentYear
            )
            ->count();


        /*
        |--------------------------------------------------------------------------
        | Harvest Records This Month
        |--------------------------------------------------------------------------
        */

        $harvestThisMonth = ProductionEntry::query()
            ->where(
                'status',
                'Validated'
            )
            ->where(
                'entry_type',
                'Harvest'
            )
            ->whereMonth(
                'entry_date',
                $currentMonth
            )
            ->whereYear(
                'entry_date',
                $currentYear
            )
            ->count();


        /*
        |--------------------------------------------------------------------------
        | Crop Mortality Records This Month
        |--------------------------------------------------------------------------
        */

        $mortalityThisMonth = ProductionEntry::query()
            ->where(
                'status',
                'Validated'
            )
            ->where(
                'entry_type',
                'Mortality'
            )
            ->whereMonth(
                'entry_date',
                $currentMonth
            )
            ->whereYear(
                'entry_date',
                $currentYear
            )
            ->count();


        /*
        |--------------------------------------------------------------------------
        | Inventory Movements This Month
        |--------------------------------------------------------------------------
        |
        | Includes IN, OUT, RETURN, and other recorded movement types.
        |
        */

        $inventoryMovementsThisMonth =
            DB::table(
                'inventory_movements'
            )
                ->whereMonth(
                    'movement_date',
                    $currentMonth
                )
                ->whereYear(
                    'movement_date',
                    $currentYear
                )
                ->count();


        /*
        |--------------------------------------------------------------------------
        | Forecast Results
        |--------------------------------------------------------------------------
        |
        | Forecast viewing remains supplementary for the Director.
        |
        */

        $forecastRecords =
            DB::table(
                'forecast_results'
            )
                ->count();


        /*
        |--------------------------------------------------------------------------
        | Validated Record Totals
        |--------------------------------------------------------------------------
        */

        $validatedPlantingRecords =
            ProductionEntry::query()
                ->where(
                    'status',
                    'Validated'
                )
                ->where(
                    'entry_type',
                    'Planting'
                )
                ->count();

        $validatedHarvestRecords =
            ProductionEntry::query()
                ->where(
                    'status',
                    'Validated'
                )
                ->where(
                    'entry_type',
                    'Harvest'
                )
                ->count();

        $validatedMortalityRecords =
            ProductionEntry::query()
                ->where(
                    'status',
                    'Validated'
                )
                ->where(
                    'entry_type',
                    'Mortality'
                )
                ->count();


        /*
        |--------------------------------------------------------------------------
        | Recent Validated Production Records
        |--------------------------------------------------------------------------
        |
        | Director dashboard shows recent monitoring activity only.
        | Validation workload remains under the Crop Department Head.
        |
        */

        $recentProductionRecords =
            ProductionEntry::query()
                ->join(
                    'crops',
                    'production_entries.crop_id',
                    '=',
                    'crops.id'
                )
                ->leftJoin(
                    'users',
                    'production_entries.encoded_by',
                    '=',
                    'users.id'
                )
                ->where(
                    'production_entries.status',
                    'Validated'
                )
                ->whereIn(
                    'production_entries.entry_type',
                    [
                        'Planting',
                        'Harvest',
                        'Mortality',
                    ]
                )
                ->select(
                    'production_entries.id',
                    'production_entries.entry_date',
                    'production_entries.entry_type',
                    'production_entries.quantity',
                    'production_entries.unit',
                    'production_entries.cause',
                    'crops.name as crop',
                    'crops.category',
                    'users.name as encoded_by'
                )
                ->orderByDesc(
                    'production_entries.entry_date'
                )
                ->orderByDesc(
                    'production_entries.id'
                )
                ->take(8)
                ->get()
                ->map(function ($entry) {
                    return [
                        'id' =>
                            $entry->id,

                        'entry_date' =>
                            $entry->entry_date,

                        'entry_type' =>
                            $entry->entry_type,

                        'quantity' =>
                            (float)
                            $entry->quantity,

                        'unit' =>
                            $entry->unit,

                        'cause' =>
                            $entry->cause,

                        'crop' =>
                            $entry->crop,

                        'category' =>
                            $entry->category
                            ?? 'Uncategorized',

                        'encoded_by' =>
                            $entry->encoded_by
                            ?? 'Unknown Staff',
                    ];
                })
                ->values();


        /*
        |--------------------------------------------------------------------------
        | Recent Inventory Movements
        |--------------------------------------------------------------------------
        */

        $recentInventoryMovements =
            DB::table(
                'inventory_movements'
            )
                ->join(
                    'crops',
                    'inventory_movements.crop_id',
                    '=',
                    'crops.id'
                )
                ->leftJoin(
                    'users',
                    'inventory_movements.recorded_by',
                    '=',
                    'users.id'
                )
                ->select(
                    'inventory_movements.id',
                    'inventory_movements.movement_date',
                    'inventory_movements.movement_type',
                    'inventory_movements.quantity',
                    'inventory_movements.unit',
                    'crops.name as crop',
                    'crops.category',
                    'users.name as recorded_by'
                )
                ->orderByDesc(
                    'inventory_movements.movement_date'
                )
                ->orderByDesc(
                    'inventory_movements.id'
                )
                ->take(6)
                ->get()
                ->map(function ($item) {
                    return [
                        'id' =>
                            $item->id,

                        'movement_date' =>
                            $item->movement_date,

                        'movement_type' =>
                            strtoupper(
                                $item->movement_type
                            ),

                        'quantity' =>
                            (float)
                            $item->quantity,

                        'unit' =>
                            $item->unit,

                        'crop' =>
                            $item->crop,

                        'category' =>
                            $item->category
                            ?? 'Uncategorized',

                        'recorded_by' =>
                            $item->recorded_by
                            ?? 'Unknown User',
                    ];
                })
                ->values();


        /*
        |--------------------------------------------------------------------------
        | RESPONSE
        |--------------------------------------------------------------------------
        */

        return Inertia::render(
            'Dashboard/Director',
            [
                'director' => [
                    'name' =>
                        $user->name,

                    'email' =>
                        $user->email,

                    'role' =>
                        'Director',
                ],


                'dashboardStats' => [
                    'totalUsers' =>
                        $totalUsers,

                    'plantingThisMonth' =>
                        $plantingThisMonth,

                    'harvestThisMonth' =>
                        $harvestThisMonth,

                    'mortalityThisMonth' =>
                        $mortalityThisMonth,

                    'inventoryMovementsThisMonth' =>
                        $inventoryMovementsThisMonth,

                    'forecastRecords' =>
                        $forecastRecords,

                    'validatedPlantingRecords' =>
                        $validatedPlantingRecords,

                    'validatedHarvestRecords' =>
                        $validatedHarvestRecords,

                    'validatedMortalityRecords' =>
                        $validatedMortalityRecords,

                    'currentMonth' =>
                        now()->format('F'),

                    'currentYear' =>
                        $currentYear,
                ],


                'recentProductionRecords' =>
                    $recentProductionRecords,


                'recentInventoryMovements' =>
                    $recentInventoryMovements,
            ]
        );
    }
}