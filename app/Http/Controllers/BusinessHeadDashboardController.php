<?php



namespace App\Http\Controllers;



use App\Models\ProductionEntry;

use Illuminate\Http\Request;

use Illuminate\Support\Facades\Auth;

use Illuminate\Support\Facades\DB;

use Inertia\Inertia;



class BusinessHeadDashboardController extends Controller

{

    public function index(Request $request)

    {

        $user = Auth::user();



        if (!$user) {

            return redirect('/login');

        }





        $currentMonth =

            now()->format('F');



        $currentYear =

            now()->year;



        $currentPeriod =

            now()

                ->startOfMonth()

                ->format('Y-m-d');





        /*

        |--------------------------------------------------------------------------

        | AVAILABLE HARVEST YEARS

        |--------------------------------------------------------------------------

        */



        $harvestYears =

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

                ->orderByDesc(

                    'year'

                )

                ->pluck(

                    'year'

                )

                ->filter()

                ->map(

                    fn ($year) =>

                        (int) $year

                )

                ->values();





        /*

        |--------------------------------------------------------------------------

        | SELECTED CHART YEAR

        |--------------------------------------------------------------------------

        */



        $chartYear =

            (int)

            $request->input(

                'chart_year',

                $currentYear

            );





        if (

            $harvestYears->isNotEmpty()

            &&

            !$harvestYears->contains(

                $chartYear

            )

        ) {

            $chartYear =

                $harvestYears

                    ->contains(

                        $currentYear

                    )

                    ? $currentYear

                    : (int)

                    $harvestYears

                        ->first();

        }





        /*

        |--------------------------------------------------------------------------

        | CURRENT APPLICABLE CROP PRICES

        |--------------------------------------------------------------------------

        |

        | A crop price remains applicable until a newer price is recorded.

        |--------------------------------------------------------------------------

        */



        $activeCropPrices =

            DB::table(

                'crop_pricing'

            )

                ->whereRaw(

                    "

                    STR_TO_DATE(

                        CONCAT(

                            year,

                            '-',

                            month,

                            '-01'

                        ),

                        '%Y-%M-%d'

                    )

                    <= ?

                    ",

                    [

                        $currentPeriod,

                    ]

                )

                ->distinct()

                ->count(

                    'crop_id'

                );





        /*

        |--------------------------------------------------------------------------

        | VALIDATED HARVEST RECORDS

        |--------------------------------------------------------------------------

        */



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





        /*

        |--------------------------------------------------------------------------

        | INVENTORY MOVEMENT RECORDS

        |--------------------------------------------------------------------------

        */



        $inventoryMovementRecords =

            DB::table(

                'inventory_movements'

            )

                ->count();





        /*

        |--------------------------------------------------------------------------

        | ESTIMATED HARVEST VALUE

        |--------------------------------------------------------------------------

        |

        | Uses the latest applicable crop price on or before the harvest month.

        |--------------------------------------------------------------------------

        */



        $estimatedHarvestValue =

            DB::table(

                'production_entries as production'

            )

                ->where(

                    'production.status',

                    'Validated'

                )

                ->where(

                    'production.entry_type',

                    'Harvest'

                )

                ->selectRaw(

                    "

                    COALESCE(

                        SUM(

                            production.quantity

                            *

                            COALESCE(

                                (

                                    SELECT

                                        pricing.price_per_unit

                                    FROM

                                        crop_pricing AS pricing

                                    WHERE

                                        pricing.crop_id =

                                            production.crop_id

                                        AND
                                        pricing.unit =
                                            production.unit
                                        AND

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

                                            production.entry_date,

                                            '%Y-%m-01'

                                        )

                                    ORDER BY

                                        pricing.year DESC,

                                        MONTH(

                                            STR_TO_DATE(

                                                pricing.month,

                                                '%M'

                                            )

                                        ) DESC,

                                        pricing.id DESC

                                    LIMIT 1

                                ),

                                0

                            )

                        ),

                        0

                    ) AS total_value

                    "

                )

                ->value(

                    'total_value'

                );





        /*

        |--------------------------------------------------------------------------

        | HARVEST VALUE TREND FOR SELECTED YEAR

        |--------------------------------------------------------------------------

        */



        $monthlyHarvestValues =

            DB::table(

                'production_entries as production'

            )

                ->where(

                    'production.status',

                    'Validated'

                )

                ->where(

                    'production.entry_type',

                    'Harvest'

                )

                ->whereYear(

                    'production.entry_date',

                    $chartYear

                )

                ->select(

                    DB::raw(

                        'MONTH(production.entry_date) as month_number'

                    ),



                    DB::raw(

                        "

                        COALESCE(

                            SUM(

                                production.quantity

                                *

                                COALESCE(

                                    (

                                        SELECT

                                            pricing.price_per_unit

                                        FROM

                                            crop_pricing AS pricing

                                        WHERE

                                            pricing.crop_id =

                                                production.crop_id

                                            AND
                                        pricing.unit =
                                            production.unit
                                        AND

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

                                                production.entry_date,

                                                '%Y-%m-01'

                                            )

                                        ORDER BY

                                            pricing.year DESC,

                                            MONTH(

                                                STR_TO_DATE(

                                                    pricing.month,

                                                    '%M'

                                                )

                                            ) DESC,

                                            pricing.id DESC

                                        LIMIT 1

                                    ),

                                    0

                                )

                            ),

                            0

                        ) as value

                        "

                    )

                )

                ->groupBy(

                    'month_number'

                )

                ->orderBy(

                    'month_number'

                )

                ->get()

                ->keyBy(

                    fn ($item) =>

                        (int)

                        $item->month_number

                );





        /*

        |--------------------------------------------------------------------------

        | COMPLETE MONTH SEQUENCE

        |--------------------------------------------------------------------------

        |

        | Current year: January through current month.

        | Past year: January through December.

        |--------------------------------------------------------------------------

        */



        $lastMonth =

            $chartYear ===

            $currentYear

                ? now()->month

                : 12;





        $harvestValueTrend =

            collect(

                range(

                    1,

                    $lastMonth

                )

            )

                ->map(

                    function (

                        $monthNumber

                    ) use (

                        $monthlyHarvestValues,

                        $chartYear

                    ) {

                        $monthData =

                            $monthlyHarvestValues

                                ->get(

                                    $monthNumber

                                );





                        return [

                            'month' =>

                                date(

                                    'F',

                                    mktime(

                                        0,

                                        0,

                                        0,

                                        $monthNumber,

                                        1

                                    )

                                ),



                            'period' =>

                                date(

                                    'M',

                                    mktime(

                                        0,

                                        0,

                                        0,

                                        $monthNumber,

                                        1

                                    )

                                )

                                . ' '

                                . $chartYear,



                            'month_number' =>

                                $monthNumber,



                            'value' =>

                                $monthData

                                    ? (float)

                                    $monthData

                                        ->value

                                    : 0,

                        ];

                    }

                )

                ->values();





        /*

        |--------------------------------------------------------------------------

        | RECENT VALIDATED HARVEST RECORDS

        |--------------------------------------------------------------------------

        */



        $recentHarvestRecords =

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

                )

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

                ->take(8)

                ->get()

                ->map(

                    function ($record) {

                        $pricePerUnit =

                            $record

                                ->applicable_price !==

                            null

                                ? (float)

                                $record

                                    ->applicable_price

                                : null;





                        $totalValue =

                            $pricePerUnit !==

                            null

                                ? round(

                                    (float)

                                    $record

                                        ->quantity

                                    *

                                    $pricePerUnit,

                                    2

                                )

                                : null;





                        return [

                            'id' =>

                                $record->id,



                            'entry_date' =>

                                $record

                                    ->entry_date,



                            'crop' =>

                                $record->crop,



                            'category' =>

                                $record

                                    ->category,



                            'quantity' =>

                                (float)

                                $record

                                    ->quantity,



                            'unit' =>

                                $record->unit,



                            'price_per_unit' =>

                                $pricePerUnit,



                            'total_value' =>

                                $totalValue,



                            'encoded_by' =>

                                $record

                                    ->encoded_by

                                ?? 'Unknown Staff',

                        ];

                    }

                );





        /*

        |--------------------------------------------------------------------------

        | RESPONSE

        |--------------------------------------------------------------------------

        */



        return Inertia::render(

            'Dashboard/BusinessHead',

            [

                'businessHead' => [

                    'name' =>

                        $user->name,



                    'email' =>

                        $user->email,



                    'role' =>

                        'Business Office Head',

                ],





                'dashboardStats' => [

                    'activeCropPrices' =>

                        $activeCropPrices,



                    'validatedHarvestRecords' =>

                        $validatedHarvestRecords,



                    'inventoryMovementRecords' =>

                        $inventoryMovementRecords,



                    'estimatedHarvestValue' =>

                        (float)

                        (

                            $estimatedHarvestValue

                            ?? 0

                        ),



                    'currentPriceMonth' =>

                        $currentMonth,



                    'currentPriceYear' =>

                        $currentYear,

                ],





                'harvestValueTrend' =>

                    $harvestValueTrend,





                'harvestTrendOptions' => [

                    'selectedYear' =>

                        $chartYear,



                    'years' =>

                        $harvestYears,

                ],





                'recentHarvestRecords' =>

                    $recentHarvestRecords,

            ]

        );

    }

}