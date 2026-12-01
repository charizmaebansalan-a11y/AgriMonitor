<?php



namespace App\Http\Controllers;



use App\Models\Crop;

use App\Models\ProductionEntry;

use Illuminate\Http\Request;

use Illuminate\Support\Collection;

use Illuminate\Support\Facades\Auth;

use Illuminate\Support\Facades\DB;

use Inertia\Inertia;



class BusinessHeadReportsController extends Controller

{

    public function index(Request $request)

    {

        $user = Auth::user();



        if (!$user) {

            return redirect('/login');

        }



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

$dateFrom = $request->has('date_from')
    ? ($dateFilters['date_from'] ?? null)
    : now()->startOfYear()->toDateString();

$dateTo = $request->has('date_to')
    ? ($dateFilters['date_to'] ?? null)
    : now()->endOfYear()->toDateString();



        $category = $request->input('category');

        $cropId = $request->input('crop_id');





        /*

        |--------------------------------------------------------------------------

        | HARVEST RECORDS

        |--------------------------------------------------------------------------

        */



        $harvestQuery = ProductionEntry::query()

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

            );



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

            $harvestQuery->where(

                'crops.category',

                $category

            );

        }



        if ($cropId) {

            $harvestQuery->where(

                'production_entries.crop_id',

                $cropId

            );

        }





        /*

        |--------------------------------------------------------------------------

        | HARVEST VALUE USING APPLICABLE CROP PRICE

        |--------------------------------------------------------------------------

        */



        $harvestRecords = (clone $harvestQuery)

            ->select(

                'production_entries.id',

                'production_entries.crop_id',

                'production_entries.entry_date',

                'production_entries.quantity',

                'production_entries.unit',

                'crops.name as crop',

                'crops.category'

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

            ->orderBy(

                'production_entries.entry_date'

            )

            ->orderBy(

                'production_entries.id'

            )

            ->get()

            ->map(

                function ($record) {

                    $price =

                        $record->applicable_price !==

                        null

                            ? (float)

                            $record->applicable_price

                            : null;



                    $value =

                        $price !==

                        null

                            ? round(

                                (float)

                                $record->quantity

                                * $price,

                                2

                            )

                            : null;



                    return [

                        'id' =>

                            (int)

                            $record->id,



                        'crop_id' =>

                            (int)

                            $record->crop_id,



                        'crop' =>

                            (string)

                            $record->crop,



                        'category' =>

                            (string)

                            $record->category,



                        'entry_date' =>

                            (string)

                            $record->entry_date,



                        'quantity' =>

                            (float)

                            $record->quantity,



                        'unit' =>

                            (string)

                            $record->unit,



                        'price_per_unit' =>

                            $price,



                        'total_value' =>

                            $value,



                        'has_price' =>

                            $price !== null,

                    ];

                }

            );





        /*

        |--------------------------------------------------------------------------

        | 3.3.1 HARVEST VALUE SUMMARY

        |--------------------------------------------------------------------------

        */



        $harvestValueSummary =

            $harvestRecords

                ->groupBy(

                    'crop_id'

                )

                ->map(

                    function (

                        Collection $records

                    ) {

                        $first =

                            $records->first();



                        if (

                            !is_array(

                                $first

                            )

                        ) {

                            return null;

                        }





                        $pricedRecords =

                            $records->filter(

                                fn ($record) =>

                                    is_array(

                                        $record

                                    )

                                    &&

                                    (

                                        $record[

                                            'has_price'

                                        ]

                                        ?? false

                                    ) ===

                                    true

                            );





                        $unpricedRecords =

                            $records->filter(

                                fn ($record) =>

                                    is_array(

                                        $record

                                    )

                                    &&

                                    (

                                        $record[

                                            'has_price'

                                        ]

                                        ?? false

                                    ) ===

                                    false

                            );





                        $totalQuantity =

                            (float)

                            $records->sum(

                                fn ($record) =>

                                    is_array(

                                        $record

                                    )

                                        ? (float)

                                        (

                                            $record[

                                                'quantity'

                                            ]

                                            ?? 0

                                        )

                                        : 0

                            );





                        $pricedQuantity =

                            (float)

                            $pricedRecords->sum(

                                fn ($record) =>

                                    is_array(

                                        $record

                                    )

                                        ? (float)

                                        (

                                            $record[

                                                'quantity'

                                            ]

                                            ?? 0

                                        )

                                        : 0

                            );





                        $unpricedQuantity =

                            (float)

                            $unpricedRecords->sum(

                                fn ($record) =>

                                    is_array(

                                        $record

                                    )

                                        ? (float)

                                        (

                                            $record[

                                                'quantity'

                                            ]

                                            ?? 0

                                        )

                                        : 0

                            );





                        $estimatedValue =

                            $pricedRecords

                                ->isNotEmpty()

                                ? (float)

                                $pricedRecords

                                    ->sum(

                                        fn ($record) =>

                                            is_array(

                                                $record

                                            )

                                                ? (float)

                                                (

                                                    $record[

                                                        'total_value'

                                                    ]

                                                    ?? 0

                                                )

                                                : 0

                                    )

                                : null;





                        $averageValuePerUnit =

                            $pricedQuantity >

                                0

                            &&

                            $estimatedValue !==

                                null

                                ? round(

                                    $estimatedValue /

                                    $pricedQuantity,

                                    2

                                )

                                : null;





                        $pricingStatus =

                            $pricedRecords

                                ->isEmpty()

                                ? 'Price Unavailable'

                                : (

                                    $unpricedRecords

                                        ->isNotEmpty()

                                        ? 'Partial Pricing'

                                        : 'Fully Priced'

                                );





                        return [

                            'crop_id' =>

                                (int)

                                (

                                    $first[

                                        'crop_id'

                                    ]

                                    ?? 0

                                ),



                            'crop' =>

                                (string)

                                (

                                    $first[

                                        'crop'

                                    ]

                                    ?? 'Unknown Crop'

                                ),



                            'category' =>

                                (string)

                                (

                                    $first[

                                        'category'

                                    ]

                                    ?? 'Uncategorized'

                                ),



                            'unit' =>

                                (string)

                                (

                                    $first[

                                        'unit'

                                    ]

                                    ?? ''

                                ),



                            'record_count' =>

                                $records->count(),



                            'quantity' =>

                                $totalQuantity,



                            'priced_quantity' =>

                                $pricedQuantity,



                            'unpriced_quantity' =>

                                $unpricedQuantity,



                            'value' =>

                                $estimatedValue,



                            'average_value_per_unit' =>

                                $averageValuePerUnit,



                            'pricing_status' =>

                                $pricingStatus,

                        ];

                    }

                )

                ->filter()

                ->sortByDesc(

                    fn ($record) =>

                        is_array(

                            $record

                        )

                            ? (

                                $record[

                                    'value'

                                ]

                                ?? -1

                            )

                            : -1

                )

                ->values();





        $validatedHarvestRecords =

            $harvestRecords->count();





        $harvestRecordsWithoutPrice =

            $harvestRecords

                ->filter(

                    fn ($record) =>

                        is_array(

                            $record

                        )

                        &&

                        (

                            $record[

                                'has_price'

                            ]

                            ?? false

                        ) ===

                        false

                )

                ->count();





        $totalHarvestValue =

            (float)

            $harvestRecords->sum(

                fn ($record) =>

                    is_array(

                        $record

                    )

                        ? (float)

                        (

                            $record[

                                'total_value'

                            ]

                            ?? 0

                        )

                        : 0

            );





        /*

        |--------------------------------------------------------------------------

        | CROP PRICING RECORDS

        |--------------------------------------------------------------------------

        */



        $pricingQuery =

            DB::table(

                'crop_pricing'

            )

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

            $pricingQuery->where(

                'crops.category',

                $category

            );

        }





        if ($cropId) {

            $pricingQuery->where(

                'crop_pricing.crop_id',

                $cropId

            );

        }





        $pricingRecords =

            $pricingQuery

                ->select(

                    'crop_pricing.id',

                    'crop_pricing.crop_id',

                    'crop_pricing.month',

                    'crop_pricing.year',

                    'crop_pricing.price_per_unit',

                    'crop_pricing.unit',

                    'crop_pricing.remarks',

                    'crops.name as crop',

                    'crops.category',

                    'users.name as encoded_by'

                )

                ->orderByDesc(

                    'crop_pricing.year'

                )

                ->orderByRaw(

                    "

                    MONTH(

                        STR_TO_DATE(

                            crop_pricing.month,

                            '%M'

                        )

                    ) DESC

                    "

                )

                ->orderByDesc(

                    'crop_pricing.id'

                )

                ->get();





        /*

        |--------------------------------------------------------------------------

        | 3.3.2 CROP PRICING SUMMARY

        |--------------------------------------------------------------------------

        */



        $cropPricingSummary =

            $pricingRecords

                ->groupBy(

                    'crop_id'

                )

                ->map(

                    function (

                        Collection $records

                    ) {

                        $latest =

                            $records->first();



                        if (

                            !is_object(

                                $latest

                            )

                        ) {

                            return null;

                        }





                        $prices =

                            $records

                                ->map(

                                    fn ($record) =>

                                        is_object(

                                            $record

                                        )

                                            ? (float)

                                            $record

                                                ->price_per_unit

                                            : null

                                )

                                ->filter(

                                    fn ($price) =>

                                        $price !==

                                        null

                                )

                                ->values();





                        return [

                            'crop_id' =>

                                (int)

                                $latest

                                    ->crop_id,



                            'crop' =>

                                (string)

                                $latest

                                    ->crop,



                            'category' =>

                                (string)

                                $latest

                                    ->category,



                            'unit' =>

                                (string)

                                $latest

                                    ->unit,



                            'price_records' =>

                                $records

                                    ->count(),



                            'latest_price' =>

                                (float)

                                $latest

                                    ->price_per_unit,



                            'latest_period' =>

                                (string)

                                $latest

                                    ->month

                                . ' '

                                . (string)

                                $latest

                                    ->year,



                            'average_price' =>

                                $prices

                                    ->isNotEmpty()

                                    ? round(

                                        (float)

                                        $prices

                                            ->avg(),

                                        2

                                    )

                                    : 0,



                            'minimum_price' =>

                                $prices

                                    ->isNotEmpty()

                                    ? (float)

                                    $prices

                                        ->min()

                                    : 0,



                            'maximum_price' =>

                                $prices

                                    ->isNotEmpty()

                                    ? (float)

                                    $prices

                                        ->max()

                                    : 0,

                        ];

                    }

                )

                ->filter()

                ->sortBy(

                    fn ($record) =>

                        is_array(

                            $record

                        )

                            ? (

                                $record[

                                    'crop'

                                ]

                                ?? ''

                            )

                            : ''

                )

                ->values();





        /*

        |--------------------------------------------------------------------------

        | INVENTORY MOVEMENTS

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





        if ($cropId) {

            $inventoryQuery->where(

                'inventory_movements.crop_id',

                $cropId

            );

        }





        /*

        |--------------------------------------------------------------------------

        | INVENTORY VALUE USING APPLICABLE CROP PRICE

        |--------------------------------------------------------------------------

        */



        $inventoryRecords =

            (clone $inventoryQuery)

                ->select(

                    'inventory_movements.id',

                    'inventory_movements.crop_id',

                    'inventory_movements.movement_type',

                    'inventory_movements.quantity',

                    'inventory_movements.unit',

                    'inventory_movements.movement_date',

                    'crops.name as crop',

                    'crops.category'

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

                                'inventory_movements.crop_id'

                            )

                            ->whereColumn(
                                'pricing.unit',
                                'inventory_movements.unit'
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

                                    inventory_movements.movement_date,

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

                ->orderBy(

                    'inventory_movements.movement_date'

                )

                ->orderBy(

                    'inventory_movements.id'

                )

                ->get()

                ->map(

                    function ($record) {

                        $type =

                            strtoupper(

                                trim(

                                    (string)

                                    $record

                                        ->movement_type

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

                            $movementType =

                                'IN';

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

                            $movementType =

                                'OUT';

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

                            $movementType =

                                'RETURN';

                        } else {

                            $movementType =

                                (string)

                                $record

                                    ->movement_type;

                        }





                        $price =

                            $record

                                ->applicable_price !==

                            null

                                ? (float)

                                $record

                                    ->applicable_price

                                : null;





                        $movementValue =

                            $price !==

                            null

                                ? round(

                                    (float)

                                    $record

                                        ->quantity

                                    * $price,

                                    2

                                )

                                : null;





                        return [

                            'id' =>

                                (int)

                                $record->id,



                            'crop_id' =>

                                (int)

                                $record

                                    ->crop_id,



                            'crop' =>

                                (string)

                                $record->crop,



                            'category' =>

                                (string)

                                $record

                                    ->category,



                            'movement_type' =>

                                $movementType,



                            'quantity' =>

                                (float)

                                $record

                                    ->quantity,



                            'unit' =>

                                (string)

                                $record->unit,



                            'movement_date' =>

                                (string)

                                $record

                                    ->movement_date,



                            'price_per_unit' =>

                                $price,



                            'movement_value' =>

                                $movementValue,



                            'has_price' =>

                                $price !==

                                null,

                        ];

                    }

                );





        /*

        |--------------------------------------------------------------------------

        | 3.3.3 INVENTORY PRICE SUMMARY

        |--------------------------------------------------------------------------

        */



        $inventoryPriceSummary =

            $inventoryRecords

                ->groupBy(

                    function (

                        $record

                    ) {

                        if (

                            !is_array(

                                $record

                            )

                        ) {

                            return

                                'unknown|unknown';

                        }



                        return

                            (string)

                            (

                                $record[

                                    'crop_id'

                                ]

                                ?? 'unknown'

                            )

                            . '|'

                            . (string)

                            (

                                $record[

                                    'movement_type'

                                ]

                                ?? 'unknown'

                            );

                    }

                )

                ->map(

                    function (

                        Collection $records

                    ) {

                        $first =

                            $records->first();



                        if (

                            !is_array(

                                $first

                            )

                        ) {

                            return null;

                        }





                        $pricedRecords =

                            $records->filter(

                                fn ($record) =>

                                    is_array(

                                        $record

                                    )

                                    &&

                                    (

                                        $record[

                                            'has_price'

                                        ]

                                        ?? false

                                    ) ===

                                    true

                            );





                        $unpricedRecords =

                            $records->filter(

                                fn ($record) =>

                                    is_array(

                                        $record

                                    )

                                    &&

                                    (

                                        $record[

                                            'has_price'

                                        ]

                                        ?? false

                                    ) ===

                                    false

                            );





                        $value =

                            $pricedRecords

                                ->isNotEmpty()

                                ? (float)

                                $pricedRecords

                                    ->sum(

                                        fn ($record) =>

                                            is_array(

                                                $record

                                            )

                                                ? (float)

                                                (

                                                    $record[

                                                        'movement_value'

                                                    ]

                                                    ?? 0

                                                )

                                                : 0

                                    )

                                : null;





                        return [

                            'crop_id' =>

                                (int)

                                (

                                    $first[

                                        'crop_id'

                                    ]

                                    ?? 0

                                ),



                            'crop' =>

                                (string)

                                (

                                    $first[

                                        'crop'

                                    ]

                                    ?? 'Unknown Crop'

                                ),



                            'category' =>

                                (string)

                                (

                                    $first[

                                        'category'

                                    ]

                                    ?? 'Uncategorized'

                                ),



                            'movement_type' =>

                                (string)

                                (

                                    $first[

                                        'movement_type'

                                    ]

                                    ?? 'Other'

                                ),



                            'unit' =>

                                (string)

                                (

                                    $first[

                                        'unit'

                                    ]

                                    ?? ''

                                ),



                            'record_count' =>

                                $records->count(),



                            'quantity' =>

                                (float)

                                $records->sum(

                                    fn ($record) =>

                                        is_array(

                                            $record

                                        )

                                            ? (float)

                                            (

                                                $record[

                                                    'quantity'

                                                ]

                                                ?? 0

                                            )

                                            : 0

                                ),



                            'priced_records' =>

                                $pricedRecords

                                    ->count(),



                            'unpriced_records' =>

                                $unpricedRecords

                                    ->count(),



                            'movement_value' =>

                                $value,

                        ];

                    }

                )

                ->filter()

                ->sortBy(

                    function (

                        $record

                    ) {

                        if (

                            !is_array(

                                $record

                            )

                        ) {

                            return '';

                        }



                        return

                            (string)

                            (

                                $record[

                                    'crop'

                                ]

                                ?? ''

                            )

                            . '-'

                            . (string)

                            (

                                $record[

                                    'movement_type'

                                ]

                                ?? ''

                            );

                    }

                )

                ->values();





        $inventoryRecordCount =

            $inventoryRecords->count();





        $inventoryRecordsWithoutPrice =

            $inventoryRecords

                ->filter(

                    fn ($record) =>

                        is_array(

                            $record

                        )

                        &&

                        (

                            $record[

                                'has_price'

                            ]

                            ?? false

                        ) ===

                        false

                )

                ->count();





        $totalInventoryMovementValue =

            (float)

            $inventoryRecords->sum(

                fn ($record) =>

                    is_array(

                        $record

                    )

                        ? (float)

                        (

                            $record[

                                'movement_value'

                            ]

                            ?? 0

                        )

                        : 0

            );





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

                    DB::table(

                        'crop_pricing'

                    )

                        ->pluck(

                            'year'

                        )

                )

                ->filter()

                ->unique()

                ->sortDesc()

                ->values();





        /*

        |--------------------------------------------------------------------------

        | RESPONSE

        |--------------------------------------------------------------------------

        */



        return Inertia::render(

            'Dashboard/BusinessHeadReports',

            [

                'businessHead' => [

                    'name' =>

                        $user->name,



                    'email' =>

                        $user->email,



                    'role' =>

                        'Business Office Head',

                ],





                'reportStats' => [

                    'validatedHarvestRecords' =>

                        $validatedHarvestRecords,



                    'harvestRecordsWithoutPrice' =>

                        $harvestRecordsWithoutPrice,



                    'totalHarvestValue' =>

                        round(

                            $totalHarvestValue,

                            2

                        ),



                    'pricingRecordCount' =>

                        $pricingRecords

                            ->count(),



                    'pricedCropCount' =>

                        $cropPricingSummary

                            ->count(),



                    'inventoryRecordCount' =>

                        $inventoryRecordCount,



                    'inventoryRecordsWithoutPrice' =>

                        $inventoryRecordsWithoutPrice,



                    'totalInventoryMovementValue' =>

                        round(

                            $totalInventoryMovementValue,

                            2

                        ),

                ],





                'harvestValueSummary' =>

                    $harvestValueSummary,





                'cropPricingSummary' =>

                    $cropPricingSummary,





                'inventoryPriceSummary' =>

                    $inventoryPriceSummary,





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