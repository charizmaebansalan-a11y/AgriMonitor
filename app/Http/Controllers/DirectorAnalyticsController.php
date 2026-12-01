<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use App\Models\ProductionEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DirectorAnalyticsController extends Controller
{
    public function index(Request $request)
    {
        $director = Auth::user();

        if (!$director) {
            return redirect('/login');
        }


        /*
        |--------------------------------------------------------------------------
        | FILTERS
        |--------------------------------------------------------------------------
        */

        $dateFrom = $request->filled('date_from')
            ? $request->input('date_from')
            : now()->startOfYear()->toDateString();

        $dateTo = $request->filled('date_to')
            ? $request->input('date_to')
            : now()->toDateString();

        $selectedCategory = trim(
            (string) $request->input('category', '')
        );

        $selectedCropId = $request->filled('crop_id')
            ? (int) $request->input('crop_id')
            : null;


        /*
        |--------------------------------------------------------------------------
        | FILTER OPTIONS
        |--------------------------------------------------------------------------
        */

        $categories = Crop::query()
            ->where('is_active', 1)
            ->whereNotNull('category')
            ->where('category', '!=', '')
            ->select('category')
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->values();


        $cropsQuery = Crop::query()
            ->where('is_active', 1);

        if ($selectedCategory !== '') {
            $cropsQuery->where(
                'category',
                $selectedCategory
            );
        }

        $crops = $cropsQuery
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'category',
                'unit',
            ]);


        /*
        |--------------------------------------------------------------------------
        | BASE VALIDATED PRODUCTION ENTRY QUERY
        |--------------------------------------------------------------------------
        */

        $productionBaseQuery =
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
                )
                ->whereBetween(
                    'production_entries.entry_date',
                    [
                        $dateFrom,
                        $dateTo,
                    ]
                );


        if ($selectedCategory !== '') {
            $productionBaseQuery->where(
                'crops.category',
                $selectedCategory
            );
        }


        if ($selectedCropId) {
            $productionBaseQuery->where(
                'production_entries.crop_id',
                $selectedCropId
            );
        }


        /*
        |--------------------------------------------------------------------------
        | OBJECTIVE 1.3.1 — CROP PRODUCTION TRENDS
        |--------------------------------------------------------------------------
        |
        | Actual crop production output is represented by validated harvest
        | quantities. Quantities with different units are kept separate.
        |
        */

        $productionTrends = (
            clone $productionBaseQuery
        )
            ->where(
                'production_entries.entry_type',
                'Harvest'
            )
            ->select(
                DB::raw(
                    'DATE(production_entries.entry_date) as period'
                ),
                'production_entries.unit',
                DB::raw(
                    'SUM(production_entries.quantity) as quantity'
                ),
                DB::raw(
                    'COUNT(production_entries.id) as records'
                )
            )
            ->groupBy(
                DB::raw(
                    'DATE(production_entries.entry_date)'
                ),
                'production_entries.unit'
            )
            ->orderBy('period')
            ->get()
            ->map(function ($item) {
                return [
                    'period' =>
                        $item->period,

                    'quantity' =>
                        (float) $item->quantity,

                    'records' =>
                        (int) $item->records,

                    'unit' =>
                        $item->unit,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | OBJECTIVE 1.3.2 — HARVEST SUMMARIES
        |--------------------------------------------------------------------------
        */

        $harvestBaseQuery = (
            clone $productionBaseQuery
        )
            ->where(
                'production_entries.entry_type',
                'Harvest'
            );


        $harvestRecordCount = (
            clone $harvestBaseQuery
        )
            ->count(
                'production_entries.id'
            );


        /*
        |--------------------------------------------------------------------------
        | HARVEST TOTALS PER UNIT
        |--------------------------------------------------------------------------
        |
        | Do not combine kilograms, pieces, nuts, or other incompatible units.
        |
        */

        $harvestTotalsByUnit = (
            clone $harvestBaseQuery
        )
            ->select(
                'production_entries.unit',
                DB::raw(
                    'SUM(production_entries.quantity) as total_quantity'
                ),
                DB::raw(
                    'AVG(production_entries.quantity) as average_quantity'
                ),
                DB::raw(
                    'COUNT(production_entries.id) as records'
                )
            )
            ->groupBy(
                'production_entries.unit'
            )
            ->orderBy(
                'production_entries.unit'
            )
            ->get()
            ->map(function ($item) {
                return [
                    'unit' =>
                        $item->unit ?? 'Unspecified',

                    'total_quantity' =>
                        (float) $item->total_quantity,

                    'average_quantity' =>
                        round(
                            (float) $item->average_quantity,
                            2
                        ),

                    'records' =>
                        (int) $item->records,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | HARVEST BY CROP
        |--------------------------------------------------------------------------
        */

        $harvestByCrop = (
            clone $harvestBaseQuery
        )
            ->select(
                'crops.id as crop_id',
                'crops.name as crop',
                'crops.category',
                'production_entries.unit',
                DB::raw(
                    'SUM(production_entries.quantity) as total_quantity'
                ),
                DB::raw(
                    'COUNT(production_entries.id) as records'
                )
            )
            ->groupBy(
                'crops.id',
                'crops.name',
                'crops.category',
                'production_entries.unit'
            )
            ->orderByDesc(
                'total_quantity'
            )
            ->get()
            ->map(function ($item) {
                return [
                    'crop_id' =>
                        (int) $item->crop_id,

                    'crop' =>
                        $item->crop,

                    'category' =>
                        $item->category
                        ?? 'Uncategorized',

                    'unit' =>
                        $item->unit
                        ?? 'Unspecified',

                    'quantity' =>
                        (float) $item->total_quantity,

                    'records' =>
                        (int) $item->records,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | HARVEST BY CATEGORY
        |--------------------------------------------------------------------------
        */

        $harvestByCategory = (
            clone $harvestBaseQuery
        )
            ->select(
                'crops.category',
                'production_entries.unit',
                DB::raw(
                    'SUM(production_entries.quantity) as total_quantity'
                ),
                DB::raw(
                    'COUNT(production_entries.id) as records'
                )
            )
            ->groupBy(
                'crops.category',
                'production_entries.unit'
            )
            ->orderByDesc(
                'records'
            )
            ->get()
            ->map(function ($item) {
                return [
                    'category' =>
                        $item->category
                        ?? 'Uncategorized',

                    'unit' =>
                        $item->unit
                        ?? 'Unspecified',

                    'quantity' =>
                        (float) $item->total_quantity,

                    'records' =>
                        (int) $item->records,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | HIGHEST HARVEST PERIOD PER UNIT
        |--------------------------------------------------------------------------
        */

        $highestHarvestPeriods = (
            clone $harvestBaseQuery
        )
            ->select(
                DB::raw(
                    'DATE(production_entries.entry_date) as period'
                ),
                'production_entries.unit',
                DB::raw(
                    'SUM(production_entries.quantity) as total_quantity'
                )
            )
            ->groupBy(
                DB::raw(
                    'DATE(production_entries.entry_date)'
                ),
                'production_entries.unit'
            )
            ->orderByDesc(
                'total_quantity'
            )
            ->get()
            ->groupBy(
                fn ($item) =>
                    $item->unit ?? 'Unspecified'
            )
            ->map(function ($rows, $unit) {
                $highest = $rows->first();

                return [
                    'unit' =>
                        $unit,

                    'period' =>
                        $highest->period,

                    'quantity' =>
                        (float)
                        $highest->total_quantity,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | OBJECTIVE 1.3.3 — CROP MORTALITY SUMMARIES
        |--------------------------------------------------------------------------
        */

        $mortalityBaseQuery = (
            clone $productionBaseQuery
        )
            ->where(
                'production_entries.entry_type',
                'Mortality'
            );


        $mortalityRecordCount = (
            clone $mortalityBaseQuery
        )
            ->count(
                'production_entries.id'
            );


        $mortalityAffectedCropCount = (
            clone $mortalityBaseQuery
        )
            ->distinct()
            ->count(
                'production_entries.crop_id'
            );


        /*
        |--------------------------------------------------------------------------
        | MORTALITY TOTALS PER UNIT
        |--------------------------------------------------------------------------
        */

        $mortalityTotalsByUnit = (
            clone $mortalityBaseQuery
        )
            ->select(
                'production_entries.unit',
                DB::raw(
                    'SUM(production_entries.quantity) as total_quantity'
                ),
                DB::raw(
                    'COUNT(production_entries.id) as records'
                )
            )
            ->groupBy(
                'production_entries.unit'
            )
            ->orderBy(
                'production_entries.unit'
            )
            ->get()
            ->map(function ($item) {
                return [
                    'unit' =>
                        $item->unit
                        ?? 'Unspecified',

                    'quantity' =>
                        (float)
                        $item->total_quantity,

                    'records' =>
                        (int)
                        $item->records,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | MORTALITY BY CAUSE
        |--------------------------------------------------------------------------
        |
        | Record count is included because quantities from incompatible units
        | must not be combined into one misleading total.
        |
        */

        $mortalityByCause = (
            clone $mortalityBaseQuery
        )
            ->select(
                DB::raw(
                    "COALESCE(
                        NULLIF(
                            TRIM(production_entries.cause),
                            ''
                        ),
                        'Unspecified'
                    ) as cause"
                ),
                DB::raw(
                    'COUNT(production_entries.id) as records'
                )
            )
            ->groupBy(
                DB::raw(
                    "COALESCE(
                        NULLIF(
                            TRIM(production_entries.cause),
                            ''
                        ),
                        'Unspecified'
                    )"
                )
            )
            ->orderByDesc(
                'records'
            )
            ->get()
            ->map(function ($item) {
                return [
                    'cause' =>
                        $item->cause,

                    'records' =>
                        (int) $item->records,
                ];
            })
            ->values();


        $topMortalityCause =
            $mortalityByCause->first();


        /*
        |--------------------------------------------------------------------------
        | MORTALITY BY CROP
        |--------------------------------------------------------------------------
        */

        $mortalityByCrop = (
            clone $mortalityBaseQuery
        )
            ->select(
                'crops.id as crop_id',
                'crops.name as crop',
                'crops.category',
                'production_entries.unit',
                DB::raw(
                    'SUM(production_entries.quantity) as total_quantity'
                ),
                DB::raw(
                    'COUNT(production_entries.id) as records'
                )
            )
            ->groupBy(
                'crops.id',
                'crops.name',
                'crops.category',
                'production_entries.unit'
            )
            ->orderByDesc(
                'records'
            )
            ->get()
            ->map(function ($item) {
                return [
                    'crop_id' =>
                        (int) $item->crop_id,

                    'crop' =>
                        $item->crop,

                    'category' =>
                        $item->category
                        ?? 'Uncategorized',

                    'unit' =>
                        $item->unit
                        ?? 'Unspecified',

                    'quantity' =>
                        (float)
                        $item->total_quantity,

                    'records' =>
                        (int)
                        $item->records,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | OBJECTIVE 1.3.4 — INVENTORY SUMMARIES
        |--------------------------------------------------------------------------
        */

        $inventoryBaseQuery =
            DB::table(
                'inventory_movements'
            )
                ->join(
                    'crops',
                    'inventory_movements.crop_id',
                    '=',
                    'crops.id'
                )
                ->whereBetween(
                    'inventory_movements.movement_date',
                    [
                        $dateFrom,
                        $dateTo,
                    ]
                );


        if ($selectedCategory !== '') {
            $inventoryBaseQuery->where(
                'crops.category',
                $selectedCategory
            );
        }


        if ($selectedCropId) {
            $inventoryBaseQuery->where(
                'inventory_movements.crop_id',
                $selectedCropId
            );
        }


        /*
        |--------------------------------------------------------------------------
        | INVENTORY MOVEMENT NORMALIZATION
        |--------------------------------------------------------------------------
        */

        $movementCase = "
            CASE
                WHEN UPPER(
                    inventory_movements.movement_type
                ) IN (
                    'IN',
                    'STOCK IN',
                    'STOCK_IN',
                    'INBOUND'
                )
                    THEN 'IN'

                WHEN UPPER(
                    inventory_movements.movement_type
                ) IN (
                    'OUT',
                    'STOCK OUT',
                    'STOCK-OUT',
                    'STOCK_OUT',
                    'OUTBOUND',
                    'RELEASED'
                )
                    THEN 'OUT'

                WHEN UPPER(
                    inventory_movements.movement_type
                ) IN (
                    'RETURN',
                    'RETURNED'
                )
                    THEN 'RETURN'

                ELSE 'OTHER'
            END
        ";


        /*
        |--------------------------------------------------------------------------
        | INVENTORY SUMMARY COUNTS
        |--------------------------------------------------------------------------
        */

        $inventoryMovementCounts = (
            clone $inventoryBaseQuery
        )
            ->select(
                DB::raw(
                    "{$movementCase} as movement_type"
                ),
                DB::raw(
                    'COUNT(inventory_movements.id) as records'
                )
            )
            ->groupBy(
                DB::raw($movementCase)
            )
            ->get()
            ->mapWithKeys(function ($item) {
                return [
                    $item->movement_type =>
                        (int) $item->records,
                ];
            });


        $inventoryRecordCount =
            $inventoryMovementCounts->sum();


        $inventoryInCount =
            (int) (
                $inventoryMovementCounts
                    ->get('IN', 0)
            );

        $inventoryOutCount =
            (int) (
                $inventoryMovementCounts
                    ->get('OUT', 0)
            );

        $inventoryReturnCount =
            (int) (
                $inventoryMovementCounts
                    ->get('RETURN', 0)
            );


        /*
        |--------------------------------------------------------------------------
        | INVENTORY QUANTITIES PER MOVEMENT AND UNIT
        |--------------------------------------------------------------------------
        */

        $inventoryTotalsByMovement = (
            clone $inventoryBaseQuery
        )
            ->select(
                DB::raw(
                    "{$movementCase} as movement_type"
                ),
                'inventory_movements.unit',
                DB::raw(
                    'SUM(
                        inventory_movements.quantity
                    ) as total_quantity'
                ),
                DB::raw(
                    'COUNT(
                        inventory_movements.id
                    ) as records'
                )
            )
            ->groupBy(
                DB::raw($movementCase),
                'inventory_movements.unit'
            )
            ->orderBy(
                'movement_type'
            )
            ->get()
            ->map(function ($item) {
                return [
                    'movement_type' =>
                        $item->movement_type,

                    'unit' =>
                        $item->unit
                        ?? 'Unspecified',

                    'quantity' =>
                        (float)
                        $item->total_quantity,

                    'records' =>
                        (int)
                        $item->records,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | INVENTORY MOVEMENT TREND
        |--------------------------------------------------------------------------
        */

        $inventoryTrend = (
            clone $inventoryBaseQuery
        )
            ->select(
                DB::raw(
                    'DATE(
                        inventory_movements.movement_date
                    ) as period'
                ),
                DB::raw(
                    "{$movementCase} as movement_type"
                ),
                'inventory_movements.unit',
                DB::raw(
                    'SUM(
                        inventory_movements.quantity
                    ) as quantity'
                ),
                DB::raw(
                    'COUNT(
                        inventory_movements.id
                    ) as records'
                )
            )
            ->groupBy(
                DB::raw(
                    'DATE(
                        inventory_movements.movement_date
                    )'
                ),
                DB::raw($movementCase),
                'inventory_movements.unit'
            )
            ->orderBy('period')
            ->get()
            ->map(function ($item) {
                return [
                    'period' =>
                        $item->period,

                    'movement_type' =>
                        $item->movement_type,

                    'unit' =>
                        $item->unit
                        ?? 'Unspecified',

                    'quantity' =>
                        (float)
                        $item->quantity,

                    'records' =>
                        (int)
                        $item->records,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | INVENTORY BY CROP
        |--------------------------------------------------------------------------
        */

        $inventoryByCrop = (
            clone $inventoryBaseQuery
        )
            ->select(
                'crops.id as crop_id',
                'crops.name as crop',
                'crops.category',
                DB::raw(
                    "{$movementCase} as movement_type"
                ),
                'inventory_movements.unit',
                DB::raw(
                    'SUM(
                        inventory_movements.quantity
                    ) as quantity'
                ),
                DB::raw(
                    'COUNT(
                        inventory_movements.id
                    ) as records'
                )
            )
            ->groupBy(
                'crops.id',
                'crops.name',
                'crops.category',
                DB::raw($movementCase),
                'inventory_movements.unit'
            )
            ->orderBy(
                'crops.name'
            )
            ->get()
            ->map(function ($item) {
                return [
                    'crop_id' =>
                        (int) $item->crop_id,

                    'crop' =>
                        $item->crop,

                    'category' =>
                        $item->category
                        ?? 'Uncategorized',

                    'movement_type' =>
                        $item->movement_type,

                    'unit' =>
                        $item->unit
                        ?? 'Unspecified',

                    'quantity' =>
                        (float)
                        $item->quantity,

                    'records' =>
                        (int)
                        $item->records,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | ACTIVE CROPS UNDER CURRENT FILTER
        |--------------------------------------------------------------------------
        */

        $activeCropsQuery =
            Crop::query()
                ->where(
                    'is_active',
                    1
                );


        if ($selectedCategory !== '') {
            $activeCropsQuery->where(
                'category',
                $selectedCategory
            );
        }


        if ($selectedCropId) {
            $activeCropsQuery->where(
                'id',
                $selectedCropId
            );
        }


        $activeCropCount =
            $activeCropsQuery->count();


        /*
        |--------------------------------------------------------------------------
        | RESPONSE
        |--------------------------------------------------------------------------
        */

        return Inertia::render(
            'Dashboard/DirectorAnalytics',
            [
                'director' => [
                    'name' =>
                        $director->name,

                    'email' =>
                        $director->email,

                    'role' =>
                        'Director',
                ],


                'filters' => [
                    'date_from' =>
                        $dateFrom,

                    'date_to' =>
                        $dateTo,

                    'category' =>
                        $selectedCategory,

                    'crop_id' =>
                        $selectedCropId,
                ],


                'filterOptions' => [
                    'categories' =>
                        $categories,

                    'crops' =>
                        $crops,
                ],


                /*
                |--------------------------------------------------------------------------
                | GENERAL SUMMARY
                |--------------------------------------------------------------------------
                */

                'analyticsSummary' => [
                    'activeCropCount' =>
                        $activeCropCount,

                    'dateFrom' =>
                        $dateFrom,

                    'dateTo' =>
                        $dateTo,
                ],


                /*
                |--------------------------------------------------------------------------
                | OBJECTIVE 1.3.1 — CROP PRODUCTION TRENDS
                |--------------------------------------------------------------------------
                */

                'productionTrends' =>
                    $productionTrends,


                /*
                |--------------------------------------------------------------------------
                | OBJECTIVE 1.3.2 — HARVEST SUMMARIES
                |--------------------------------------------------------------------------
                */

                'harvestSummary' => [
                    'recordCount' =>
                        $harvestRecordCount,

                    'totalsByUnit' =>
                        $harvestTotalsByUnit,

                    'highestPeriods' =>
                        $highestHarvestPeriods,
                ],

                'harvestByCrop' =>
                    $harvestByCrop,

                'harvestByCategory' =>
                    $harvestByCategory,


                /*
                |--------------------------------------------------------------------------
                | OBJECTIVE 1.3.3 — CROP MORTALITY SUMMARIES
                |--------------------------------------------------------------------------
                */

                'mortalitySummary' => [
                    'recordCount' =>
                        $mortalityRecordCount,

                    'affectedCropCount' =>
                        $mortalityAffectedCropCount,

                    'totalsByUnit' =>
                        $mortalityTotalsByUnit,

                    'topCause' =>
                        $topMortalityCause,
                ],

                'mortalityByCause' =>
                    $mortalityByCause,

                'mortalityByCrop' =>
                    $mortalityByCrop,


                /*
                |--------------------------------------------------------------------------
                | OBJECTIVE 1.3.4 — INVENTORY SUMMARIES
                |--------------------------------------------------------------------------
                */

                'inventorySummary' => [
                    'recordCount' =>
                        $inventoryRecordCount,

                    'inCount' =>
                        $inventoryInCount,

                    'outCount' =>
                        $inventoryOutCount,

                    'returnCount' =>
                        $inventoryReturnCount,

                    'totalsByMovement' =>
                        $inventoryTotalsByMovement,
                ],

                'inventoryTrend' =>
                    $inventoryTrend,

                'inventoryByCrop' =>
                    $inventoryByCrop,
            ]
        );
    }
}