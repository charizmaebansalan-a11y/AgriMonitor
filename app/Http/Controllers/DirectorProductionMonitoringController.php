<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use App\Models\ProductionEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DirectorProductionMonitoringController extends Controller
{
    public function index(Request $request)
    {
        $director = Auth::user();

        if (!$director) {
            return redirect('/login');
        }

        $validatedDates = $request->validate([
    'date_from' => ['nullable', 'date_format:Y-m-d'],
    'date_to' => ['nullable', 'date_format:Y-m-d'],
    'category' => ['nullable', 'string', 'max:255'],
]);

        $dateFrom = $validatedDates['date_from'] ?? null;
$dateTo = $validatedDates['date_to'] ?? null;
$category = $validatedDates['category'] ?? null;

        if ($dateFrom && $dateTo && $dateFrom > $dateTo) {
            return redirect('/director/production-monitoring')
                ->withErrors([
                    'date_to' => 'To Date must be on or after From Date.',
                ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Validated Production Records
        |--------------------------------------------------------------------------
        */

        $productionBase = ProductionEntry::query()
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

$getProductionRecords = function (
    string $entryType
) use ($productionBase) {
            return (clone $productionBase)
                ->where(
                    'production_entries.entry_type',
                    $entryType
                )
                ->select(
                    'production_entries.id',
                    'production_entries.entry_date',
                    'production_entries.entry_type',
                    'production_entries.quantity',
                    'production_entries.unit',
                    'production_entries.cause',
                    'production_entries.remarks',
                    'crops.id as crop_id',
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
                ->get()
                ->map(function ($item) {
                    return [
                        'id' => $item->id,

                        'date' =>
                            $item->entry_date,

                        'type' =>
                            $item->entry_type,

                        'crop_id' =>
                            (int) $item->crop_id,

                        'crop' =>
                            $item->crop,

                        'category' =>
                            $item->category
                            ?? 'Uncategorized',

                        'quantity' =>
                            (float) $item->quantity,

                        'unit' =>
                            $item->unit,

                        'cause' =>
                            $item->cause,

                        'remarks' =>
                            $item->remarks,

                        'encoded_by' =>
                            $item->encoded_by
                            ?? 'Unknown Staff',
                    ];
                })
                ->values();
        };

      /*
|--------------------------------------------------------------------------
| Objective 1.2.1 — Planting Activities
|--------------------------------------------------------------------------
*/

$plantingRecords =
    $getProductionRecords('Planting');

        /*
        |--------------------------------------------------------------------------
        | Objective 1.2.2 — Harvest Records
        |--------------------------------------------------------------------------
        */

        $harvestRecords =
            $getProductionRecords('Harvest');

        /*
        |--------------------------------------------------------------------------
        | Objective 1.2.3 — Crop Mortality Records
        |--------------------------------------------------------------------------
        */

        $mortalityRecords =
            $getProductionRecords('Mortality');

        /*
        |--------------------------------------------------------------------------
        | Objective 1.2.4 — Inventory Records
        |--------------------------------------------------------------------------
        */

        $inventoryQuery =
            DB::table('inventory_movements')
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
                );

               if ($dateFrom) {
            $inventoryQuery->whereDate(
                'inventory_movements.movement_date',
                '>=',
                $dateFrom
            );
        }

        if ($dateTo) {
            $inventoryQuery->whereDate(
                'inventory_movements.movement_date',
                '<=',
                $dateTo
            );
        }

        if ($category) {
    $inventoryQuery->where(
        'crops.category',
        $category
    );
}

$inventoryRecords =
    $inventoryQuery
        ->select(
                    'inventory_movements.id',
                    'inventory_movements.movement_date',
                    'inventory_movements.movement_type',
                    'inventory_movements.quantity',
                    'inventory_movements.unit',
                    'inventory_movements.remarks',
                    'crops.id as crop_id',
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
                ->get()
                ->map(function ($item) {
                    return [
                        'id' =>
                            $item->id,

                        'date' =>
                            $item->movement_date,

                        'movement_type' =>
                            strtoupper(
                                $item->movement_type
                            ),

                        'crop_id' =>
                            (int) $item->crop_id,

                        'crop' =>
                            $item->crop,

                        'category' =>
                            $item->category
                            ?? 'Uncategorized',

                        'quantity' =>
                            (float) $item->quantity,

                        'unit' =>
                            $item->unit,

                        'remarks' =>
                            $item->remarks,

                        'recorded_by' =>
                            $item->recorded_by
                            ?? 'Unknown User',
                    ];
                })
                ->values();

        /*
        |--------------------------------------------------------------------------
        | Objective 1.2.5 — Crop Unit Prices
        |--------------------------------------------------------------------------
        */

        $pricingQuery =
            DB::table('crop_pricing')
                ->join(
                    'crops',
                    'crop_pricing.crop_id',
                    '=',
                    'crops.id'
                )
                ->leftJoin(
                    'users',
                    'crop_pricing.encoded_by',
                    '=',
                    'users.id'
                );

          /*
         * Crop pricing has month and year only.
         * Include pricing periods that overlap the
         * selected calendar date range.
         */
        $pricingPeriod = "
            STR_TO_DATE(
                CONCAT(
                    crop_pricing.year,
                    '-',
                    crop_pricing.month,
                    '-01'
                ),
                '%Y-%M-%d'
            )
        ";

        if ($dateFrom) {
            $pricingQuery->whereRaw(
                "LAST_DAY($pricingPeriod) >= ?",
                [$dateFrom]
            );
        }

        if ($dateTo) {
            $pricingQuery->whereRaw(
                "$pricingPeriod <= ?",
                [$dateTo]
            );
        }

        if ($category) {
    $pricingQuery->where(
        'crops.category',
        $category
    );
}

$pricingRecords =
    $pricingQuery
        ->select(
                    'crop_pricing.id',
                    'crop_pricing.month',
                    'crop_pricing.year',
                    'crop_pricing.created_at',
                    'crop_pricing.price_per_unit',
                    'crop_pricing.unit',
                    'crop_pricing.remarks',
                    'crops.id as crop_id',
                    'crops.name as crop',
                    'crops.category',
                    'users.name as encoded_by'
                )
                ->orderByDesc(
                    'crop_pricing.year'
                )
                ->orderByDesc(
                    'crop_pricing.id'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'id' =>
                            $item->id,

                        'month' =>
                            $item->month,

                        'year' =>
                            (int) $item->year,

                        'created_at' => $item->created_at
    ? \Carbon\Carbon::parse(
        $item->created_at,
        'UTC'
    )->setTimezone('Asia/Manila')
        ->format('Y-m-d H:i:s')
    : null,

                        'crop_id' =>
                            (int) $item->crop_id,

                        'crop' =>
                            $item->crop,

                        'category' =>
                            $item->category
                            ?? 'Uncategorized',

                        'price_per_unit' =>
                            (float)
                            $item->price_per_unit,

                        'unit' =>
                            $item->unit,

                        'remarks' =>
                            $item->remarks,

                        'encoded_by' =>
                            $item->encoded_by
                            ?? 'Unknown User',
                    ];
                })
                ->values();

        /*
        |--------------------------------------------------------------------------
        | Summary Counts
        |--------------------------------------------------------------------------
        */

        $monitoringStats = [
            'planting' =>
                $plantingRecords->count(),

            'harvest' =>
                $harvestRecords->count(),

            'mortality' =>
                $mortalityRecords->count(),

            'inventory' =>
                $inventoryRecords->count(),

            'pricing' =>
                $pricingRecords->count(),
        ];

        /*
        |--------------------------------------------------------------------------
        | Filter Options
        |--------------------------------------------------------------------------
        */

        $productionYears =
            ProductionEntry::query()
                ->whereNotNull('entry_date')
                ->selectRaw(
                    'YEAR(entry_date) as year'
                )
                ->distinct()
                ->pluck('year');

        $inventoryYears =
            DB::table('inventory_movements')
                ->whereNotNull('movement_date')
                ->selectRaw(
                    'YEAR(movement_date) as year'
                )
                ->distinct()
                ->pluck('year');

        $pricingYears =
            DB::table('crop_pricing')
                ->whereNotNull('year')
                ->select('year')
                ->distinct()
                ->pluck('year');

        $years =
            $productionYears
                ->merge($inventoryYears)
                ->merge($pricingYears)
                ->filter()
                ->map(
                    fn ($value) =>
                        (int) $value
                )
                ->unique()
                ->sortDesc()
                ->values();

        $categories =
            Crop::query()
                ->where('is_active', 1)
                ->whereNotNull('category')
                ->where(
                    'category',
                    '!=',
                    ''
                )
                ->select('category')
                ->distinct()
                ->orderBy('category')
                ->pluck('category')
                ->values();

        $crops =
            Crop::query()
                ->where('is_active', 1)
                ->orderBy('name')
                ->get([
                    'id',
                    'name',
                    'category',
                    'unit',
                ]);

        return Inertia::render(
            'Dashboard/DirectorProductionMonitoring',
            [
                'director' => [
                    'name' =>
                        $director->name,

                    'email' =>
                        $director->email,

                    'role' =>
                        'Director',
                ],

                'monitoringStats' =>
                    $monitoringStats,

                'plantingRecords' =>
                    $plantingRecords,

                'harvestRecords' =>
                    $harvestRecords,

                'mortalityRecords' =>
                    $mortalityRecords,

                'inventoryRecords' =>
                    $inventoryRecords,

                'pricingRecords' =>
                    $pricingRecords,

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
],
            ]
        );
    }
}