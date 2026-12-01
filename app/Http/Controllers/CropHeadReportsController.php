<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use App\Models\ProductionEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class CropHeadReportsController extends Controller
{
    public function index(
        Request $request
    ) {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }


        /*
        |--------------------------------------------------------------------------
        | FILTERS
        |--------------------------------------------------------------------------
        */

        $validatedDates = $request->validate([
    'date_from' => ['nullable', 'date_format:Y-m-d'],
    'date_to' => [
        'nullable',
        'date_format:Y-m-d',
        ...($request->filled('date_from')
            ? ['after_or_equal:date_from']
            : []),
    ],
]);

$dateFrom = $validatedDates['date_from'] ?? null;
$dateTo = $validatedDates['date_to'] ?? null;

        $category =
            $request->input(
                'category'
            );

        $cropId =
            $request->input(
                'crop_id'
            );


        /*
        |--------------------------------------------------------------------------
        | BASE VALIDATED PRODUCTION RECORDS
        |--------------------------------------------------------------------------
        */

        $productionBase =
            ProductionEntry::query()
                ->join(
                    'crops',
                    'production_entries.crop_id',
                    '=',
                    'crops.id'
                )
                ->where(
                    'production_entries.status',
                    'Validated'
                );


        if ($dateFrom) {
    $productionBase->whereDate(
        'production_entries.entry_date',
        '>=',
        $dateFrom
    );
}

if ($dateTo) {
    $productionBase->whereDate(
        'production_entries.entry_date',
        '<=',
        $dateTo
    );
}


        if ($category) {
            $productionBase->where(
                'crops.category',
                $category
            );
        }


        if ($cropId) {
            $productionBase->where(
                'production_entries.crop_id',
                $cropId
            );
        }


        /*
        |--------------------------------------------------------------------------
        | PLANTING SUMMARY
        |--------------------------------------------------------------------------
        */

        $plantingSummary =
            (clone $productionBase)
                ->where(
                    'production_entries.entry_type',
                    'Planting'
                )
                ->select(
                    'production_entries.crop_id',
                    'crops.name as crop',
                    'crops.category',
                    'production_entries.unit',

                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    ),

                    DB::raw(
                        'SUM(production_entries.quantity) as quantity'
                    )
                )
                ->groupBy(
                    'production_entries.crop_id',
                    'crops.name',
                    'crops.category',
                    'production_entries.unit'
                )
                ->orderBy(
                    'crops.name'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'crop_id' =>
                            $item->crop_id,

                        'crop' =>
                            $item->crop,

                        'category' =>
                            $item->category,

                        'unit' =>
                            $item->unit
                            ?: 'Unspecified',

                        'records' =>
                            (int)
                            $item->records,

                        'quantity' =>
                            (float)
                            $item->quantity,
                    ];
                });


        /*
        |--------------------------------------------------------------------------
        | HARVEST SUMMARY
        |--------------------------------------------------------------------------
        */

        $harvestSummary =
            (clone $productionBase)
                ->where(
                    'production_entries.entry_type',
                    'Harvest'
                )
                ->select(
                    'production_entries.crop_id',
                    'crops.name as crop',
                    'crops.category',
                    'production_entries.unit',

                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    ),

                    DB::raw(
                        'SUM(production_entries.quantity) as quantity'
                    )
                )
                ->groupBy(
                    'production_entries.crop_id',
                    'crops.name',
                    'crops.category',
                    'production_entries.unit'
                )
                ->orderBy(
                    'crops.name'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'crop_id' =>
                            $item->crop_id,

                        'crop' =>
                            $item->crop,

                        'category' =>
                            $item->category,

                        'unit' =>
                            $item->unit
                            ?: 'Unspecified',

                        'records' =>
                            (int)
                            $item->records,

                        'quantity' =>
                            (float)
                            $item->quantity,
                    ];
                });


        /*
        |--------------------------------------------------------------------------
        | CROP MORTALITY SUMMARY
        |--------------------------------------------------------------------------
        */

        $mortalitySummary =
            (clone $productionBase)
                ->where(
                    'production_entries.entry_type',
                    'Mortality'
                )
                ->select(
                    'production_entries.crop_id',
                    'crops.name as crop',
                    'crops.category',
                    'production_entries.unit',

                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    ),

                    DB::raw(
                        'SUM(production_entries.quantity) as quantity'
                    )
                )
                ->groupBy(
                    'production_entries.crop_id',
                    'crops.name',
                    'crops.category',
                    'production_entries.unit'
                )
                ->orderBy(
                    'crops.name'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'crop_id' =>
                            $item->crop_id,

                        'crop' =>
                            $item->crop,

                        'category' =>
                            $item->category,

                        'unit' =>
                            $item->unit
                            ?: 'Unspecified',

                        'records' =>
                            (int)
                            $item->records,

                        'quantity' =>
                            (float)
                            $item->quantity,
                    ];
                });


        /*
        |--------------------------------------------------------------------------
        | INVENTORY BASE
        |--------------------------------------------------------------------------
        */

        $inventoryBase =
            DB::table(
                'inventory_movements'
            )
                ->join(
                    'crops',
                    'inventory_movements.crop_id',
                    '=',
                    'crops.id'
                );


        if ($dateFrom) {
    $inventoryBase->whereDate(
        'inventory_movements.movement_date',
        '>=',
        $dateFrom
    );
}

if ($dateTo) {
    $inventoryBase->whereDate(
        'inventory_movements.movement_date',
        '<=',
        $dateTo
    );
}


        if ($category) {
            $inventoryBase->where(
                'crops.category',
                $category
            );
        }


        if ($cropId) {
            $inventoryBase->where(
                'inventory_movements.crop_id',
                $cropId
            );
        }


        /*
        |--------------------------------------------------------------------------
        | INVENTORY SUMMARY
        |--------------------------------------------------------------------------
        |
        | IN, OUT and RETURN are retained as separate movement types.
        | Units are also kept separate.
        |--------------------------------------------------------------------------
        */

        $inventorySummary =
            (clone $inventoryBase)
                ->select(
                    'inventory_movements.crop_id',
                    'crops.name as crop',
                    'crops.category',
                    'inventory_movements.movement_type',
                    'inventory_movements.unit',

                    DB::raw(
                        'COUNT(inventory_movements.id) as records'
                    ),

                    DB::raw(
                        'SUM(inventory_movements.quantity) as quantity'
                    )
                )
                ->groupBy(
                    'inventory_movements.crop_id',
                    'crops.name',
                    'crops.category',
                    'inventory_movements.movement_type',
                    'inventory_movements.unit'
                )
                ->orderBy(
                    'crops.name'
                )
                ->orderBy(
                    'inventory_movements.movement_type'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'crop_id' =>
                            $item->crop_id,

                        'crop' =>
                            $item->crop,

                        'category' =>
                            $item->category,

                        'movement_type' =>
                            strtoupper(
                                $item->movement_type
                            ),

                        'unit' =>
                            $item->unit
                            ?: 'Unspecified',

                        'records' =>
                            (int)
                            $item->records,

                        'quantity' =>
                            (float)
                            $item->quantity,
                    ];
                });


        /*
        |--------------------------------------------------------------------------
        | REPORT STATISTICS
        |--------------------------------------------------------------------------
        */

        $reportStats = [
            'plantingRecords' =>
                (clone $productionBase)
                    ->where(
                        'production_entries.entry_type',
                        'Planting'
                    )
                    ->count(),


            'harvestRecords' =>
                (clone $productionBase)
                    ->where(
                        'production_entries.entry_type',
                        'Harvest'
                    )
                    ->count(),


            'mortalityRecords' =>
                (clone $productionBase)
                    ->where(
                        'production_entries.entry_type',
                        'Mortality'
                    )
                    ->count(),


            'inventoryMovements' =>
                (clone $inventoryBase)
                    ->count(
                        'inventory_movements.id'
                    ),
        ];


        /*
        |--------------------------------------------------------------------------
        | FILTER OPTIONS
        |--------------------------------------------------------------------------
        */

        $productionYears =
            ProductionEntry::query()
                ->where(
                    'status',
                    'Validated'
                )
                ->whereNotNull(
                    'entry_date'
                )
                ->selectRaw(
                    'YEAR(entry_date) as year'
                )
                ->distinct()
                ->pluck(
                    'year'
                );


        $inventoryYears =
            DB::table(
                'inventory_movements'
            )
                ->whereNotNull(
                    'movement_date'
                )
                ->selectRaw(
                    'YEAR(movement_date) as year'
                )
                ->distinct()
                ->pluck(
                    'year'
                );


        $years =
            $productionYears
                ->merge(
                    $inventoryYears
                )
                ->filter()
                ->map(
                    fn ($value) =>
                        (int)
                        $value
                )
                ->unique()
                ->sortDesc()
                ->values();


        $categories =
            Crop::query()
                ->where(
                    'is_active',
                    1
                )
                ->select(
                    'category'
                )
                ->distinct()
                ->orderBy(
                    'category'
                )
                ->pluck(
                    'category'
                )
                ->filter()
                ->values();


        $crops =
            Crop::query()
                ->where(
                    'is_active',
                    1
                )
                ->orderBy(
                    'name'
                )
                ->get([
                    'id',
                    'name',
                    'category',
                    'unit',
                ]);


        return Inertia::render(
            'Dashboard/CropHeadReports',
            [
                'cropHead' => [
                    'name' =>
                        $user->name,

                    'email' =>
                        $user->email,

                    'role' =>
                        'Crop Department Head',
                ],


                'reportStats' =>
                    $reportStats,


                'plantingSummary' =>
                    $plantingSummary,


                'harvestSummary' =>
                    $harvestSummary,


                'mortalitySummary' =>
                    $mortalitySummary,


                'inventorySummary' =>
                    $inventorySummary,


                'filterOptions' => [
                    'years' =>
                        $years,

                    'categories' =>
                        $categories,

                    'crops' =>
                        $crops,
                ],


                'filters' => [
    'date_from' => $dateFrom,
    'date_to' => $dateTo,
    'category' => $category,
    'crop_id' => $cropId,
],
            ]
        );
    }
}