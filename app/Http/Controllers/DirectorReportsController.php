<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use App\Models\ProductionEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DirectorReportsController extends Controller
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

$dateFrom = $request->has('date_from')
    ? ($validatedDates['date_from'] ?? null)
    : now()->startOfYear()->toDateString();

$dateTo = $request->has('date_to')
    ? ($validatedDates['date_to'] ?? null)
    : now()->endOfYear()->toDateString();

        $selectedCategory = trim(
            (string) $request->input(
                'category',
                ''
            )
        );

        $selectedCropId =
            $request->filled('crop_id')
                ? (int) $request->input('crop_id')
                : null;

        $selectedReportType = trim(
            (string) $request->input(
                'report_type',
                'production-records'
            )
        );


        $allowedReportTypes = [
            'production-records',
            'crop-performance',
            'inventory',
            'forecast',
        ];


        if (
            !in_array(
                $selectedReportType,
                $allowedReportTypes,
                true
            )
        ) {
            $selectedReportType =
                'production-records';
        }


        /*
        |--------------------------------------------------------------------------
        | FILTER OPTIONS
        |--------------------------------------------------------------------------
        */

        $productionYears =
            ProductionEntry::query()
                ->whereNotNull(
                    'entry_date'
                )
                ->selectRaw(
                    'DISTINCT YEAR(entry_date) as year'
                )
                ->pluck('year');


        $inventoryYears =
            DB::table(
                'inventory_movements'
            )
                ->whereNotNull(
                    'movement_date'
                )
                ->selectRaw(
                    'DISTINCT YEAR(movement_date) as year'
                )
                ->pluck('year');


        $forecastYears =
            DB::table(
                'forecast_results'
            )
                ->whereNotNull(
                    'year'
                )
                ->select('year')
                ->distinct()
                ->pluck('year');


        $years =
            $productionYears
                ->merge(
                    $inventoryYears
                )
                ->merge(
                    $forecastYears
                )
                ->push(
                    now()->year
                )
                ->filter()
                ->map(
                    fn ($year) =>
                        (int) $year
                )
                ->unique()
                ->sortDesc()
                ->values();


        $categories =
            Crop::query()
                ->whereNotNull(
                    'category'
                )
                ->where(
                    'category',
                    '!=',
                    ''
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
                );


        $cropsQuery =
            Crop::query()
                ->where(
                    'is_active',
                    1
                );


        if (
            $selectedCategory !== ''
        ) {
            $cropsQuery->where(
                'category',
                $selectedCategory
            );
        }


        $crops =
            $cropsQuery
                ->orderBy(
                    'name'
                )
                ->get([
                    'id',
                    'name',
                    'category',
                    'unit',
                ]);


        /*
        |--------------------------------------------------------------------------
        | PRODUCTION RECORDS REPORT
        |--------------------------------------------------------------------------
        |
        | "Production" is the module concept.
        | Specific record types are Planting, Harvest, and Mortality.
        |
        */

        $productionQuery =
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
                ->when($dateFrom, function ($query) use ($dateFrom) {
    $query->whereDate(
        'production_entries.entry_date',
        '>=',
        $dateFrom
    );
})
->when($dateTo, function ($query) use ($dateTo) {
    $query->whereDate(
        'production_entries.entry_date',
        '<=',
        $dateTo
    );
})
                ->whereIn(
                    'production_entries.entry_type',
                    [
                        'Planting',
                        'Harvest',
                        'Mortality',
                    ]
                );


        if (
            $selectedCategory !== ''
        ) {
            $productionQuery->where(
                'crops.category',
                $selectedCategory
            );
        }


        if ($selectedCropId) {
            $productionQuery->where(
                'production_entries.crop_id',
                $selectedCropId
            );
        }


        $productionRecords =
            $productionQuery
                ->select(
                    'production_entries.id',
                    'production_entries.entry_date',
                    'production_entries.entry_type',
                    'production_entries.quantity',
                    'production_entries.unit',
                    'production_entries.cause',
                    'production_entries.status',
                    'crops.id as crop_id',
                    'crops.name as crop',
                    'crops.category'
                )
                ->orderByDesc(
                    'production_entries.entry_date'
                )
                ->orderBy(
                    'crops.name'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'id' =>
                            $item->id,

                        'date' =>
                            $item->entry_date,

                        'entry_type' =>
                            $item->entry_type,

                        'crop_id' =>
                            (int)
                            $item->crop_id,

                        'crop' =>
                            $item->crop,

                        'category' =>
                            $item->category
                            ?? 'Uncategorized',

                        'quantity' =>
                            (float)
                            $item->quantity,

                        'unit' =>
                            $item->unit,

                        'cause' =>
                            $item->cause,

                        'status' =>
                            $item->status,
                    ];
                })
                ->values();


        /*
        |--------------------------------------------------------------------------
        | HARVEST PERFORMANCE REPORT
        |--------------------------------------------------------------------------
        */

        $cropPerformanceQuery =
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
                ->where(
                    'production_entries.entry_type',
                    'Harvest'
                )
                ->when($dateFrom, function ($query) use ($dateFrom) {
    $query->whereDate(
        'production_entries.entry_date',
        '>=',
        $dateFrom
    );
})
->when($dateTo, function ($query) use ($dateTo) {
    $query->whereDate(
        'production_entries.entry_date',
        '<=',
        $dateTo
    );
});


        if (
            $selectedCategory !== ''
        ) {
            $cropPerformanceQuery->where(
                'crops.category',
                $selectedCategory
            );
        }


        if ($selectedCropId) {
            $cropPerformanceQuery->where(
                'production_entries.crop_id',
                $selectedCropId
            );
        }


        $cropPerformanceRecords =
            $cropPerformanceQuery
                ->select(
                    'crops.id as crop_id',
                    'crops.name as crop',
                    'crops.category',
                    'production_entries.unit',

                    DB::raw(
                        'SUM(
                            production_entries.quantity
                        ) as total_harvest'
                    ),

                    DB::raw(
                        'COUNT(
                            production_entries.id
                        ) as total_records'
                    ),

                    DB::raw(
                        'MIN(
                            production_entries.entry_date
                        ) as first_record_date'
                    ),

                    DB::raw(
                        'MAX(
                            production_entries.entry_date
                        ) as latest_record_date'
                    )
                )
                ->groupBy(
                    'crops.id',
                    'crops.name',
                    'crops.category',
                    'production_entries.unit'
                )
                ->orderByDesc(
                    'total_harvest'
                )
                ->get()
                ->map(
                    function (
                        $item,
                        $index
                    ) {
                        return [
                            'rank' =>
                                $index + 1,

                            'crop_id' =>
                                (int)
                                $item->crop_id,

                            'crop' =>
                                $item->crop,

                            'category' =>
                                $item->category
                                ?? 'Uncategorized',

                            'unit' =>
                                $item->unit,

                            'total_harvest' =>
                                (float)
                                $item->total_harvest,

                            'total_records' =>
                                (int)
                                $item->total_records,

                            'first_record_date' =>
                                $item
                                    ->first_record_date,

                            'latest_record_date' =>
                                $item
                                    ->latest_record_date,
                        ];
                    }
                )
                ->values();


        /*
        |--------------------------------------------------------------------------
        | INVENTORY RECORDS REPORT
        |--------------------------------------------------------------------------
        |
        | Includes IN, OUT, RETURN, and other recorded inventory movements.
        |
        */

        $inventoryQuery =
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
                ->when($dateFrom, function ($query) use ($dateFrom) {
    $query->whereDate(
        'inventory_movements.movement_date',
        '>=',
        $dateFrom
    );
})
->when($dateTo, function ($query) use ($dateTo) {
    $query->whereDate(
        'inventory_movements.movement_date',
        '<=',
        $dateTo
    );
});


        if (
            $selectedCategory !== ''
        ) {
            $inventoryQuery->where(
                'crops.category',
                $selectedCategory
            );
        }


        if ($selectedCropId) {
            $inventoryQuery->where(
                'inventory_movements.crop_id',
                $selectedCropId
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
                    'crops.name as crop',
                    'crops.category',
                    'users.name as recorded_by'
                )
                ->orderByDesc(
                    'inventory_movements.movement_date'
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
                                $item
                                    ->movement_type
                            ),

                        'crop' =>
                            $item->crop,

                        'category' =>
                            $item->category
                            ?? 'Uncategorized',

                        'quantity' =>
                            (float)
                            $item->quantity,

                        'unit' =>
                            $item->unit,

                        'recorded_by' =>
                            $item->recorded_by
                            ?? 'Unknown User',
                    ];
                })
                ->values();


        /*
        |--------------------------------------------------------------------------
        | FORECAST PERFORMANCE REPORT
        |--------------------------------------------------------------------------
        */

        $forecastQuery =
            DB::table(
                'forecast_results'
            )
                ->leftJoin(
                    'crops',
                    'forecast_results.crop_id',
                    '=',
                    'crops.id'
                )
                ->when($dateFrom, function ($query) use ($dateFrom) {
    $query->where(
        'forecast_results.year',
        '>=',
        (int) substr($dateFrom, 0, 4)
    );
})
->when($dateTo, function ($query) use ($dateTo) {
    $query->where(
        'forecast_results.year',
        '<=',
        (int) substr($dateTo, 0, 4)
    );
});


        if (
            $selectedCategory !== ''
        ) {
            $forecastQuery->where(
                'crops.category',
                $selectedCategory
            );
        }


        if ($selectedCropId) {
            $forecastQuery->where(
                'forecast_results.crop_id',
                $selectedCropId
            );
        }


        $forecastRecords =
            $forecastQuery
                ->select(
                    'forecast_results.id',
                    'forecast_results.crop_id',
                    'forecast_results.forecast_type',
                    'forecast_results.month',
                    'forecast_results.year',
                    'forecast_results.forecast_value',
                    'forecast_results.actual_value',
                    'forecast_results.error_margin',
                    'forecast_results.model',
                    'crops.name as crop',
                    'crops.category',
                    'crops.unit'
                )
                ->orderBy(
                    'forecast_results.year'
                )
                ->orderBy(
                    'forecast_results.month'
                )
                ->orderBy(
                    'crops.name'
                )
                ->get()
                ->map(function ($item) {

                    $forecastValue =
                        (float) (
                            $item->forecast_value
                            ?? 0
                        );

                    $actualValue =
                        $item->actual_value !==
                        null
                            ? (float)
                            $item->actual_value
                            : null;


                    $mape = null;


                    if (
                        $actualValue !==
                            null &&
                        $actualValue != 0
                    ) {
                        $mape =
                            abs(
                                (
                                    $actualValue -
                                    $forecastValue
                                ) /
                                $actualValue
                            ) * 100;
                    } elseif (
                        $item
                            ->error_margin !==
                        null
                    ) {
                        $mape =
                            (float)
                            $item
                                ->error_margin;
                    }


                    return [
                        'id' =>
                            $item->id,

                        'crop_id' =>
                            $item->crop_id,

                        'crop' =>
                            $item->crop
                            ?? 'Unknown Crop',

                        'category' =>
                            $item->category
                            ?? 'Uncategorized',

                        'unit' =>
                            $item->unit,

                        'forecast_type' =>
                            $item
                                ->forecast_type,

                        'month' =>
                            $item->month,

                        'year' =>
                            (int)
                            $item->year,

                        'forecast_value' =>
                            $forecastValue,

                        'actual_value' =>
                            $actualValue,

                        'mape' =>
                            $mape !== null
                                ? round(
                                    $mape,
                                    2
                                )
                                : null,

                        'evaluation' =>
                            $actualValue !== null
                                ? 'Evaluated'
                                : 'Waiting for Actual Harvest',

                        'model' =>
                            $item->model
                            ?? 'SMA',
                    ];
                                })
                ->filter(function ($item) use ($dateFrom, $dateTo) {
                    if (!$dateFrom && !$dateTo) {
                        return true;
                    }

                    $year = (int) $item['year'];
                    $period = strtoupper(trim((string) $item['month']));

                    $startMonth = 1;
                    $endMonth = 12;
                    $startDay = 1;
                    $endDay = null;

                    if ($period === 'ANNUAL') {
                        $startMonth = 1;
                        $endMonth = 12;
                    } elseif (preg_match('/^Q([1-4])$/', $period, $match)) {
                        $startMonth = ((int) $match[1] - 1) * 3 + 1;
                        $endMonth = $startMonth + 2;
                    } elseif ($period === 'H1') {
                        $startMonth = 1;
                        $endMonth = 6;
                    } elseif ($period === 'H2') {
                        $startMonth = 7;
                        $endMonth = 12;
                    } elseif (preg_match('/^(0[1-9]|1[0-2])-([AB])$/', $period, $match)) {
                        $startMonth = (int) $match[1];
                        $endMonth = $startMonth;

                        if ($match[2] === 'A') {
                            $endDay = 15;
                        } else {
                            $startDay = 16;
                        }
                    } elseif (
                        ctype_digit($period) &&
                        (int) $period >= 1 &&
                        (int) $period <= 12
                    ) {
                        $startMonth = (int) $period;
                        $endMonth = $startMonth;
                    } else {
                        return false;
                    }

                    $periodStart = \Carbon\Carbon::create(
                        $year,
                        $startMonth,
                        $startDay
                    )->toDateString();

                    $periodEnd = \Carbon\Carbon::create(
                        $year,
                        $endMonth,
                        1
                    );

                    if ($endDay !== null) {
                        $periodEnd->day($endDay);
                    } else {
                        $periodEnd->endOfMonth();
                    }

                    $periodEnd = $periodEnd->toDateString();

                    return (!$dateFrom || $periodEnd >= $dateFrom)
                        && (!$dateTo || $periodStart <= $dateTo);
                })
                ->values();


        /*
        |--------------------------------------------------------------------------
        | SUMMARY COUNTS
        |--------------------------------------------------------------------------
        |
        | Use counts instead of adding incompatible quantity units.
        |
        */

        $plantingRecordCount =
            $productionRecords
                ->where(
                    'entry_type',
                    'Planting'
                )
                ->count();


        $harvestRecordCount =
            $productionRecords
                ->where(
                    'entry_type',
                    'Harvest'
                )
                ->count();


        $mortalityRecordCount =
            $productionRecords
                ->where(
                    'entry_type',
                    'Mortality'
                )
                ->count();


        $inventoryRecordCount =
            $inventoryRecords
                ->count();


        $evaluatedForecasts =
            $forecastRecords
                ->filter(
                    fn ($item) =>
                        $item['mape'] !==
                        null
                );


        $averageMape =
            $evaluatedForecasts
                ->isNotEmpty()
                ? round(
                    $evaluatedForecasts
                        ->avg('mape'),
                    2
                )
                : null;


        /*
        |--------------------------------------------------------------------------
        | RESPONSE
        |--------------------------------------------------------------------------
        */

        return Inertia::render(
            'Dashboard/DirectorReports',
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
    'date_from' => $dateFrom,
    'date_to' => $dateTo,

                    'category' =>
                        $selectedCategory,

                    'crop_id' =>
                        $selectedCropId,

                    'report_type' =>
                        $selectedReportType,
                ],


                'filterOptions' => [
                    'years' =>
                        $years,

                    'categories' =>
                        $categories,

                    'crops' =>
                        $crops,

                    'reportTypes' => [
                        [
                            'value' =>
                                'production-records',

                            'label' =>
                                'Production Records',
                        ],
                        [
                            'value' =>
                                'crop-performance',

                            'label' =>
                                'Harvest Performance',
                        ],
                        [
                            'value' =>
                                'inventory',

                            'label' =>
                                'Inventory Records',
                        ],
                        [
                            'value' =>
                                'forecast',

                            'label' =>
                                'Forecast Performance',
                        ],
                    ],
                ],


                'reportSummary' => [
                    'plantingRecordCount' =>
                        $plantingRecordCount,

                    'harvestRecordCount' =>
                        $harvestRecordCount,

                    'mortalityRecordCount' =>
                        $mortalityRecordCount,

                    'inventoryRecordCount' =>
                        $inventoryRecordCount,

                    'forecastRecordCount' =>
                        $forecastRecords
                            ->count(),

                    'averageMape' =>
                        $averageMape,

                    'dateFrom' => $dateFrom,
'dateTo' => $dateTo,
                ],


                'productionRecords' =>
                    $productionRecords,

                'cropPerformanceRecords' =>
                    $cropPerformanceRecords,

                'inventoryRecords' =>
                    $inventoryRecords,

                'forecastRecords' =>
                    $forecastRecords,
            ]
        );
    }
}