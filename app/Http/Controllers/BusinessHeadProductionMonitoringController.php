<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use App\Models\CropPricing;
use App\Models\ProductionEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class BusinessHeadProductionMonitoringController extends Controller
{
    private const MONTHS = [
        1 => 'January',
        2 => 'February',
        3 => 'March',
        4 => 'April',
        5 => 'May',
        6 => 'June',
        7 => 'July',
        8 => 'August',
        9 => 'September',
        10 => 'October',
        11 => 'November',
        12 => 'December',
    ];


    public function index(Request $request)
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }


        /*
        |--------------------------------------------------------------------------
        | SHARED FILTERS
        |--------------------------------------------------------------------------
        */

        $activeTab = $request->input(
            'tab',
            'harvest'
        );

        if (
            !in_array(
                $activeTab,
                [
                    'harvest',
                    'inventory',
                    'pricing',
                ],
                true
            )
        ) {
            $activeTab = 'harvest';
        }


        $search = trim(
            (string) $request->input(
                'search',
                ''
            )
        );

       $dateFilters = $request->validate([
    'date_from' => ['nullable', 'date_format:Y-m-d'],
    'date_to' => [
        'nullable',
        'date_format:Y-m-d',
        ...($request->filled('date_from')
            ? ['after_or_equal:date_from']
            : []),
    ],
]);

$dateFrom = $dateFilters['date_from'] ?? null;
$dateTo = $dateFilters['date_to'] ?? null;

$movementType = $request->input('movement_type');

$category = $request->validate([
    'category' => ['nullable', 'string', 'max:255'],
])['category'] ?? null;

        /*
        |--------------------------------------------------------------------------
        | HARVEST RECORDS
        |--------------------------------------------------------------------------
        */

        $harvestQuery =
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
                ->where(
                    'production_entries.entry_type',
                    'Harvest'
                );


        if ($search !== '') {
            $harvestQuery->where(
                function ($query) use (
                    $search
                ) {
                    $query
                        ->where(
                            'crops.name',
                            'like',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'crops.category',
                            'like',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'users.name',
                            'like',
                            "%{$search}%"
                        );
                }
            );
        }


       if ($dateFrom) {
    $harvestQuery->whereDate(
        'production_entries.entry_date',
        '>=',
        $dateFrom
    );
}

if ($dateTo) {
    $harvestQuery->whereDate(
        'production_entries.entry_date',
        '<=',
        $dateTo
    );
}

if ($category) {
    $harvestQuery->where('crops.category', $category);
}

        $harvestRecords =
            (clone $harvestQuery)
                ->select(
                    'production_entries.id',
                    'production_entries.crop_id',
                    'production_entries.entry_date',
                    'production_entries.quantity',
                    'production_entries.unit',
                    'crops.name as crop',
                    'crops.category',
                    'users.name as encoded_by'
                )
                ->selectSub(
                    function ($query) {
                        $query
                            ->from(
                                'crop_pricing as pricing'
                            )
                            ->select(
                                'pricing.price_per_unit'
                            )
                            ->whereColumn(
    'pricing.crop_id',
    'production_entries.crop_id'
)
->whereColumn(
    'pricing.unit',
    'production_entries.unit'
)
                            ->whereRaw(
                                "
                                STR_TO_DATE(
                                    CONCAT(
                                        pricing.year,
                                        '-',
                                        pricing.month,
                                        '-01'
                                    ),
                                    '%Y-%M-%d'
                                )
                                <=
                                DATE_FORMAT(
                                    production_entries.entry_date,
                                    '%Y-%m-01'
                                )
                                "
                            )
                            ->orderByDesc(
                                'pricing.year'
                            )
                            ->orderByRaw(
                                "
                                MONTH(
                                    STR_TO_DATE(
                                        pricing.month,
                                        '%M'
                                    )
                                ) DESC
                                "
                            )
                            ->orderByDesc(
                                'pricing.id'
                            )
                            ->limit(1);
                    },
                    'applicable_price'
                )
                ->orderByDesc(
                    'production_entries.entry_date'
                )
                ->orderByDesc(
                    'production_entries.id'
                )
                ->get()
                ->map(
                    function ($record) {
                        $price =
                            $record
                                ->applicable_price !==
                            null
                                ? (float)
                                $record
                                    ->applicable_price
                                : null;


                        return [
                            'id' =>
                                $record->id,

                            'crop_id' =>
                                $record->crop_id,

                            'date' =>
                                $record->entry_date,

                            'crop' =>
                                $record->crop,

                            'category' =>
                                $record->category,

                            'quantity' =>
                                (float)
                                $record->quantity,

                            'unit' =>
                                $record->unit,

                            'price_per_unit' =>
                                $price,

                            'estimated_value' =>
                                $price !== null
                                    ? round(
                                        (
                                            (float)
                                            $record
                                                ->quantity
                                        ) *
                                        $price,
                                        2
                                    )
                                    : null,

                            'encoded_by' =>
                                $record
                                    ->encoded_by
                                ?? 'Unknown Staff',
                        ];
                    }
                );


        /*
        |--------------------------------------------------------------------------
        | INVENTORY RECORDS
        |--------------------------------------------------------------------------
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
                );


        if ($search !== '') {
            $inventoryQuery->where(
                function ($query) use (
                    $search
                ) {
                    $query
                        ->where(
                            'crops.name',
                            'like',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'crops.category',
                            'like',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'users.name',
                            'like',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'inventory_movements.remarks',
                            'like',
                            "%{$search}%"
                        );
                }
            );
        }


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


        if ($movementType) {
            $inventoryQuery->where(
                'inventory_movements.movement_type',
                $movementType
            );
        }


        if ($category) {
    $inventoryQuery->where('crops.category', $category);
}

        $inventoryRecords =
            (clone $inventoryQuery)
                ->select(
                    'inventory_movements.id',
                    'inventory_movements.crop_id',
                    'inventory_movements.movement_type',
                    'inventory_movements.quantity',
                    'inventory_movements.unit',
                    'inventory_movements.production_entry_id',
                    'inventory_movements.movement_date',
                    'inventory_movements.remarks',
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
                ->map(
                    function ($record) {
                        return [
                            'id' =>
                                $record->id,

                            'crop_id' =>
                                $record->crop_id,

                            'date' =>
                                $record
                                    ->movement_date,

                            'crop' =>
                                $record->crop,

                            'category' =>
                                $record->category,

                            'movement_type' =>
                                $record
                                    ->movement_type,

                            'quantity' =>
                                (float)
                                $record->quantity,

                            'unit' =>
                                $record->unit,

                            'production_entry_id' =>
                                $record
                                    ->production_entry_id,

                            'recorded_by' =>
                                $record
                                    ->recorded_by
                                ?? 'Unknown User',

                            'remarks' =>
                                $record->remarks,
                        ];
                    }
                );


        /*
        |--------------------------------------------------------------------------
        | CROP PRICING RECORDS
        |--------------------------------------------------------------------------
        */

        $pricingQuery =
            CropPricing::query()
                ->with([
                    'crop:id,name,category,unit',
                    'encoder:id,name',
                ]);


        if ($search !== '') {
            $pricingQuery->whereHas(
                'crop',
                function ($query) use (
                    $search
                ) {
                    $query
                        ->where(
                            'name',
                            'like',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'category',
                            'like',
                            "%{$search}%"
                        );
                }
            );
        }


       $pricingPeriod = "
    STR_TO_DATE(
        CONCAT(crop_pricing.year, '-', crop_pricing.month, '-01'),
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
    $pricingQuery->whereHas('crop', function ($query) use ($category) {
        $query->where('category', $category);
    });
}

        $pricingRecords =
            $pricingQuery
                ->orderByDesc(
                    'year'
                )
                ->orderByRaw(
                    "
                    FIELD(
                        month,
                        'December',
                        'November',
                        'October',
                        'September',
                        'August',
                        'July',
                        'June',
                        'May',
                        'April',
                        'March',
                        'February',
                        'January'
                    )
                    "
                )
                ->orderBy(
                    'crop_id'
                )
                ->get()
                ->map(
                    function ($pricing) {
                        return [
                            'id' =>
                                $pricing->id,

                            'crop_id' =>
                                $pricing->crop_id,

                            'crop' =>
                                $pricing
                                    ->crop?->name
                                ?? 'Unknown Crop',

                            'category' =>
                                $pricing
                                    ->crop?->category
                                ?? 'Uncategorized',

                            'month' =>
                                $pricing->month,

                            'year' =>
                                (int)
                                $pricing->year,

                            'price_per_unit' =>
                                (float)
                                $pricing
                                    ->price_per_unit,

                            'unit' =>
                                $pricing->unit,

                            'recorded_at' => 
                                $pricing->getRawOriginal('created_at'),

                            'remarks' =>
                                $pricing->remarks,

                            'encoded_by' =>
                                $pricing
                                    ->encoder?->name
                                ?? 'Unknown User',
                        ];
                    }
                );


        /*
        |--------------------------------------------------------------------------
        | SUMMARY COUNTS
        |--------------------------------------------------------------------------
        */

        $movementCounts = [
            'in' => 0,
            'out' => 0,
            'return' => 0,
        ];


        foreach (
            $inventoryRecords
            as $record
        ) {
            $type =
                strtoupper(
                    trim(
                        (string)
                        $record[
                            'movement_type'
                        ]
                    )
                );


            if (
                in_array(
                    $type,
                    [
                        'IN',
                        'STOCK IN',
                        'STOCK-IN',
                        'STOCK_IN',
                        'INBOUND',
                        'RECEIVED',
                    ],
                    true
                )
            ) {
                $movementCounts['in']++;
            } elseif (
                in_array(
                    $type,
                    [
                        'OUT',
                        'STOCK OUT',
                        'STOCK-OUT',
                        'STOCK_OUT',
                        'OUTBOUND',
                        'RELEASED',
                    ],
                    true
                )
            ) {
                $movementCounts['out']++;
            } elseif (
                in_array(
                    $type,
                    [
                        'RETURN',
                        'RETURNED',
                    ],
                    true
                )
            ) {
                $movementCounts[
                    'return'
                ]++;
            }
        }


        /*
        |--------------------------------------------------------------------------
        | FILTER OPTIONS
        |--------------------------------------------------------------------------
        */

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
                    'category'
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


        $years =
            collect()
                ->merge(
                    ProductionEntry::query()
                        ->where(
                            'status',
                            'Validated'
                        )
                        ->where(
                            'entry_type',
                            'Harvest'
                        )
                        ->selectRaw(
                            'YEAR(entry_date) as year'
                        )
                        ->distinct()
                        ->pluck(
                            'year'
                        )
                )
                ->merge(
                    DB::table(
                        'inventory_movements'
                    )
                        ->selectRaw(
                            'YEAR(movement_date) as year'
                        )
                        ->distinct()
                        ->pluck(
                            'year'
                        )
                )
                ->merge(
                    CropPricing::query()
                        ->pluck(
                            'year'
                        )
                )
                ->filter()
                ->unique()
                ->sortDesc()
                ->values();


        $movementTypes =
            DB::table(
                'inventory_movements'
            )
                ->select(
                    'movement_type'
                )
                ->distinct()
                ->orderBy(
                    'movement_type'
                )
                ->pluck(
                    'movement_type'
                )
                ->filter()
                ->values();


        return Inertia::render(
            'Dashboard/BusinessHeadProductionMonitoring',
            [
                'businessHead' => [
                    'name' =>
                        $user->name,

                    'email' =>
                        $user->email,

                    'role' =>
                        'Business Office Head',
                ],


                'activeTab' =>
                    $activeTab,


                'harvestRecords' =>
                    $harvestRecords,


                'inventoryRecords' =>
                    $inventoryRecords,


                'pricingRecords' =>
                    $pricingRecords,


                'summary' => [
                    'harvestRecords' =>
                        $harvestRecords
                            ->count(),

                    'inventoryRecords' =>
                        $inventoryRecords
                            ->count(),

                    'pricingRecords' =>
                        $pricingRecords
                            ->count(),

                    'stockInRecords' =>
                        $movementCounts['in'],

                    'stockOutRecords' =>
                        $movementCounts['out'],

                    'returnRecords' =>
                        $movementCounts[
                            'return'
                        ],
                ],


                'filterOptions' => [
                    'categories' =>
                        $categories,

                    'crops' =>
                        $crops,

                    'years' =>
                        $years,

                    'movementTypes' =>
                        $movementTypes,
                ],


               'filters' => [
    'search' => $search,
    'date_from' => $dateFrom,
    'date_to' => $dateTo,
    'movement_type' => $movementType,
    'category' => $category,
                ],
            ]
        );
    }
}