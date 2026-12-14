<?php



namespace App\Services;



use App\Models\Crop;

use App\Models\ForecastResult;

use App\Models\ProductionEntry;

use Carbon\Carbon;

use Illuminate\Support\Facades\Auth;



class ForecastService

{

    private int $smaPeriod = 3;





    /*

    |--------------------------------------------------------------------------

    | GENERATE SMA FORECASTS

    |--------------------------------------------------------------------------

    */



    public function generateSmaForecasts(?int $cropId = null): void

    {

        $userId = Auth::id() ?? 1;



        $crops = Crop::query()
    ->where('is_active', 1)
    ->when($cropId !== null, function ($query) use ($cropId) {
        $query->whereKey($cropId);
    })
    ->get();





        foreach ($crops as $crop) {

            $generatedForecastKeys = [];





            $harvestRecords =

                $this->getValidatedHarvestRecords(

                    $crop

                );





            if ($harvestRecords->isEmpty()) {

                $this->deleteObsoleteForecasts(

                    $crop,

                    $generatedForecastKeys

                );



                continue;

            }





            $groupedRecords =

                $this->groupHarvestRecords(

                    $harvestRecords,

                    $crop->category

                );





            /*

            |--------------------------------------------------------------------------

            | At least three applicable harvest observations are required.

            |--------------------------------------------------------------------------

            */



            if (

                $groupedRecords->count() <

                $this->smaPeriod

            ) {

                $this->deleteObsoleteForecasts(

                    $crop,

                    $generatedForecastKeys

                );



                continue;

            }





            /*

            |--------------------------------------------------------------------------

            | HISTORICAL BACK-TEST FORECASTS

            |--------------------------------------------------------------------------

            |

            | For every period after the first three available harvest periods:

            |

            | Forecast(t) =

            |     Actual(t-1) + Actual(t-2) + Actual(t-3)

            |     ---------------------------------------

            |                       3

            |

            | The corresponding actual value is then used to compute APE.

            |--------------------------------------------------------------------------

            */



            for (

                $i = $this->smaPeriod;

                $i < $groupedRecords->count();

                $i++

            ) {

                $previousRecords =

                    $groupedRecords->slice(

                        $i - $this->smaPeriod,

                        $this->smaPeriod

                    );





                $forecastValue =

                    round(

                        $previousRecords->avg(

                            'actual_value'

                        ),

                        2

                    );





                $currentRecord =

                    $groupedRecords[$i];





                $actualValue =

                    round(

                        $currentRecord[

                            'actual_value'

                        ],

                        2

                    );





                /*

                |--------------------------------------------------------------------------

                | ABSOLUTE PERCENTAGE ERROR (APE)

                |--------------------------------------------------------------------------

                |

                | Each forecast period has one APE.

                | MAPE is the mean of these APE values.

                |--------------------------------------------------------------------------

                */



                $ape = null;





                if ($actualValue > 0) {

                    $ape = round(

                        abs(

                            (

                                $actualValue -

                                $forecastValue

                            ) /

                            $actualValue

                        ) * 100,

                        2

                    );

                }





                ForecastResult::updateOrCreate(

                    [

                        'crop_id' =>

                            $crop->id,



                        'forecast_type' =>

                            'Harvest Forecast',



                        'month' =>

                            $currentRecord[

                                'period'

                            ],



                        'year' =>

                            $currentRecord[

                                'year'

                            ],

                    ],

                    [

                        'forecast_value' =>

                            $forecastValue,



                        'actual_value' =>

                            $actualValue,



                        /*

                        |--------------------------------------------------------------------------

                        | Existing DB column retained.

                        |

                        | error_margin stores the per-period APE.

                        |--------------------------------------------------------------------------

                        */



                        'error_margin' =>

                            $ape,



                        'model' =>

                            'SMA',



                        'generated_by' =>

                            $userId,

                    ]

                );





                $generatedForecastKeys[] = [

                    'month' =>

                        (string)

                        $currentRecord[

                            'period'

                        ],



                    'year' =>

                        (int)

                        $currentRecord[

                            'year'

                        ],

                ];

            }





            /*

            |--------------------------------------------------------------------------

            | NEXT APPLICABLE HARVEST PERIOD

            |--------------------------------------------------------------------------

            */



            $nextForecastKey =

                $this->generateNextForecast(

                    $crop,

                    $groupedRecords,

                    $userId

                );





            if (

                $nextForecastKey !==

                null

            ) {

                $generatedForecastKeys[] =

                    $nextForecastKey;

            }





            /*

            |--------------------------------------------------------------------------

            | CLEAN OBSOLETE RESULTS

            |--------------------------------------------------------------------------

            */



            $this->deleteObsoleteForecasts(

                $crop,

                $generatedForecastKeys

            );

        }

    }





    /*

    |--------------------------------------------------------------------------

    | FORECAST BASIS FOR UI / DEFENSE

    |--------------------------------------------------------------------------

    |

    | Returns the three observations used by each forecast.

    |--------------------------------------------------------------------------

    */



    public function getForecastBasisMap(

        Crop $crop

    ): array {

        $harvestRecords =

            $this->getValidatedHarvestRecords(

                $crop

            );





        $groupedRecords =

            $this->groupHarvestRecords(

                $harvestRecords,

                $crop->category

            );





        if (

            $groupedRecords->count() <

            $this->smaPeriod

        ) {

            return [];

        }





        $basisMap = [];





        /*

        |--------------------------------------------------------------------------

        | HISTORICAL FORECAST BASIS

        |--------------------------------------------------------------------------

        */



        for (

            $i = $this->smaPeriod;

            $i < $groupedRecords->count();

            $i++

        ) {

            $previousRecords =

                $groupedRecords

                    ->slice(

                        $i - $this->smaPeriod,

                        $this->smaPeriod

                    )

                    ->values();





            $currentRecord =

                $groupedRecords[$i];





            $key =

                $this->makeForecastKey(

                    $currentRecord[

                        'year'

                    ],

                    $currentRecord[

                        'period'

                    ]

                );





            $basisMap[$key] =

                $this->buildBasisPayload(

                    $crop,

                    $previousRecords,

                    $currentRecord[

                        'year'

                    ],

                    $currentRecord[

                        'period'

                    ]

                );

        }





        /*

        |--------------------------------------------------------------------------

        | FUTURE FORECAST BASIS

        |--------------------------------------------------------------------------

        */



        $latestRecords =

            $groupedRecords

                ->take(

                    -$this->smaPeriod

                )

                ->values();





        $nextPeriod =

            $this->determineNextPeriod(

                $groupedRecords->last(),

                $crop->category

            );





        $key =

            $this->makeForecastKey(

                $nextPeriod['year'],

                $nextPeriod['period']

            );





        $basisMap[$key] =

            $this->buildBasisPayload(

                $crop,

                $latestRecords,

                $nextPeriod['year'],

                $nextPeriod['period']

            );





        return $basisMap;

    }





    /*

    |--------------------------------------------------------------------------

    | VALIDATED HARVEST RECORDS

    |--------------------------------------------------------------------------

    */



    private function getValidatedHarvestRecords(

        Crop $crop

    ) {

        return ProductionEntry::query()

            ->where(

                'crop_id',

                $crop->id

            )

            ->where(

                'status',

                'Validated'

            )

            ->where(

                'entry_type',

                'Harvest'

            )

            ->where(
                'unit',
                $crop->unit
            )
            ->where(

                'quantity',

                '>',

                0

            )

            ->orderBy(

                'entry_date'

            )

            ->orderBy(

                'id'

            )

            ->get();

    }





    /*

    |--------------------------------------------------------------------------

    | GROUP HARVEST RECORDS BY APPLICABLE PERIOD

    |--------------------------------------------------------------------------

    */



    private function groupHarvestRecords(

        $records,

        ?string $category

    ) {

        $grouped = [];





        foreach (

            $records as $record

        ) {

            $date =

                Carbon::parse(

                    $record->entry_date

                );





            $periodData =

                $this->determinePeriod(

                    $date,

                    $category

                );





            $key =

                $periodData['year']

                . '-'

                . $periodData['period'];





            if (

                !isset(

                    $grouped[$key]

                )

            ) {

                $grouped[$key] = [

                    'year' =>

                        $periodData[

                            'year'

                        ],



                    'period' =>

                        $periodData[

                            'period'

                        ],



                    'actual_value' =>

                        0,



                    'sort_date' =>

                        $periodData[

                            'sort_date'

                        ],

                ];

            }





            /*

            |--------------------------------------------------------------------------

            | Multiple harvest entries inside one applicable period are summed.

            |--------------------------------------------------------------------------

            */



            $grouped[$key][

                'actual_value'

            ] +=

                (float)

                $record->quantity;

        }





        return collect(

            $grouped

        )

            ->sortBy(

                'sort_date'

            )

            ->values();

    }





    /*

    |--------------------------------------------------------------------------

    | DETERMINE APPLICABLE PERIOD

    |--------------------------------------------------------------------------

    */



    private function determinePeriod(

        Carbon $date,

        ?string $category

    ): array {

        $schedule =

            $this->getScheduleType(

                $category

            );





        /*

        |--------------------------------------------------------------------------

        | ANNUAL — Fruits

        |--------------------------------------------------------------------------

        */



        if (

            $schedule ===

            'annual'

        ) {

            return [

                'year' =>

                    $date->year,



                'period' =>

                    'Annual',



                'sort_date' =>

                    Carbon::create(

                        $date->year,

                        12,

                        31

                    ),

            ];

        }





        /*

        |--------------------------------------------------------------------------

        | QUARTERLY — Vegetables, Seeds, Coconut

        |--------------------------------------------------------------------------

        */



        if (

            $schedule ===

            'quarterly'

        ) {

            $quarter =

                (int)

                ceil(

                    $date->month /

                    3

                );





            return [

                'year' =>

                    $date->year,



                'period' =>

                    'Q'

                    . $quarter,



                'sort_date' =>

                    Carbon::create(

                        $date->year,

                        $quarter * 3,

                        1

                    ),

            ];

        }





        /*

        |--------------------------------------------------------------------------

        | SEMI-ANNUAL — Seedlings, Forage

        |--------------------------------------------------------------------------

        */



        if (

            $schedule ===

            'semiannual'

        ) {

            $half =

                $date->month <=

                6

                    ? 1

                    : 2;





            return [

                'year' =>

                    $date->year,



                'period' =>

                    'H'

                    . $half,



                'sort_date' =>

                    Carbon::create(

                        $date->year,

                        $half === 1

                            ? 6

                            : 12,

                        1

                    ),

            ];

        }





        /*

        |--------------------------------------------------------------------------

        | TWICE MONTHLY — Rubber

        |--------------------------------------------------------------------------

        */



        if (

            $schedule ===

            'twice_monthly'

        ) {

            $halfMonth =

                $date->day <=

                15

                    ? 'A'

                    : 'B';





            return [

                'year' =>

                    $date->year,



                'period' =>

                    str_pad(

                        $date->month,

                        2,

                        '0',

                        STR_PAD_LEFT

                    )

                    . '-'

                    . $halfMonth,



                'sort_date' =>

                    Carbon::create(

                        $date->year,

                        $date->month,

                        $halfMonth ===

                            'A'

                            ? 1

                            : 16

                    ),

            ];

        }





        /*

        |--------------------------------------------------------------------------

        | MONTHLY — fallback / monthly categories

        |--------------------------------------------------------------------------

        */



        return [

            'year' =>

                $date->year,



            'period' =>

                str_pad(

                    $date->month,

                    2,

                    '0',

                    STR_PAD_LEFT

                ),



            'sort_date' =>

                Carbon::create(

                    $date->year,

                    $date->month,

                    1

                ),

        ];

    }





    /*

    |--------------------------------------------------------------------------

    | CATEGORY → FORECAST INTERVAL

    |--------------------------------------------------------------------------

    |

    | Both singular and plural category names are supported so the forecasting

    | logic remains compatible with existing AgriMonitor records.

    |--------------------------------------------------------------------------

    */



    private function getScheduleType(

        ?string $category

    ): string {

        $normalized =

            strtolower(

                trim(

                    (string)

                    $category

                )

            );





        return match (

            $normalized

        ) {

            'fruit',

            'fruits'

                => 'annual',





            'vegetable',

            'vegetables',

            'seed',

            'seeds',

            'coconut',

            'coconuts'

                => 'quarterly',





            'seedling',

            'seedlings',

            'forage',

            'forage crop',

            'forage crops'

                => 'semiannual',





            'rubber'

                => 'twice_monthly',





            default

                => 'monthly',

        };

    }





    /*

    |--------------------------------------------------------------------------

    | HUMAN-READABLE INTERVAL

    |--------------------------------------------------------------------------

    */



    public function getScheduleLabel(

        ?string $category

    ): string {

        return match (

            $this->getScheduleType(

                $category

            )

        ) {

            'annual'

                => 'Annual',



            'quarterly'

                => 'Quarterly',



            'semiannual'

                => 'Semi-Annual',



            'twice_monthly'

                => 'Twice Monthly',



            default

                => 'Monthly',

        };

    }





    /*

    |--------------------------------------------------------------------------

    | GENERATE NEXT FORECAST

    |--------------------------------------------------------------------------

    */



    private function generateNextForecast(

        Crop $crop,

        $records,

        int $userId

    ): ?array {

        if (

            $records->count() <

            $this->smaPeriod

        ) {

            return null;

        }





        $latestRecords =

            $records->take(

                -$this->smaPeriod

            );





        $forecastValue =

            round(

                $latestRecords->avg(

                    'actual_value'

                ),

                2

            );





        $nextPeriod =

            $this->determineNextPeriod(

                $records->last(),

                $crop->category

            );





        ForecastResult::updateOrCreate(

            [

                'crop_id' =>

                    $crop->id,



                'forecast_type' =>

                    'Harvest Forecast',



                'month' =>

                    $nextPeriod[

                        'period'

                    ],



                'year' =>

                    $nextPeriod[

                        'year'

                    ],

            ],

            [

                'forecast_value' =>

                    $forecastValue,



                'actual_value' =>

                    null,



                'error_margin' =>

                    null,



                'model' =>

                    'SMA',



                'generated_by' =>

                    $userId,

            ]

        );





        return [

            'month' =>

                (string)

                $nextPeriod[

                    'period'

                ],



            'year' =>

                (int)

                $nextPeriod[

                    'year'

                ],

        ];

    }





    /*

    |--------------------------------------------------------------------------

    | DETERMINE NEXT APPLICABLE PERIOD

    |--------------------------------------------------------------------------

    */



    private function determineNextPeriod(

        array $lastRecord,

        ?string $category

    ): array {

        $schedule =

            $this->getScheduleType(

                $category

            );





        $year =

            (int)

            $lastRecord[

                'year'

            ];



        $period =

            $lastRecord[

                'period'

            ];





        /*

        |--------------------------------------------------------------------------

        | ANNUAL

        |--------------------------------------------------------------------------

        */



        if (

            $schedule ===

            'annual'

        ) {

            return [

                'year' =>

                    $year + 1,



                'period' =>

                    'Annual',

            ];

        }





        /*

        |--------------------------------------------------------------------------

        | QUARTERLY

        |--------------------------------------------------------------------------

        */



        if (

            $schedule ===

            'quarterly'

        ) {

            $quarter =

                (int)

                str_replace(

                    'Q',

                    '',

                    $period

                );





            if (

                $quarter >=

                4

            ) {

                return [

                    'year' =>

                        $year + 1,



                    'period' =>

                        'Q1',

                ];

            }





            return [

                'year' =>

                    $year,



                'period' =>

                    'Q'

                    . (

                        $quarter +

                        1

                    ),

            ];

        }





        /*

        |--------------------------------------------------------------------------

        | SEMI-ANNUAL

        |--------------------------------------------------------------------------

        */



        if (

            $schedule ===

            'semiannual'

        ) {

            if (

                $period ===

                'H2'

            ) {

                return [

                    'year' =>

                        $year + 1,



                    'period' =>

                        'H1',

                ];

            }





            return [

                'year' =>

                    $year,



                'period' =>

                    'H2',

            ];

        }





        /*

        |--------------------------------------------------------------------------

        | TWICE MONTHLY

        |--------------------------------------------------------------------------

        */



        if (

            $schedule ===

            'twice_monthly'

        ) {

            [

                $month,

                $half,

            ] =

                explode(

                    '-',

                    $period

                );





            $month =

                (int)

                $month;





            if (

                $half ===

                'A'

            ) {

                return [

                    'year' =>

                        $year,



                    'period' =>

                        str_pad(

                            $month,

                            2,

                            '0',

                            STR_PAD_LEFT

                        )

                        . '-B',

                ];

            }





            if (

                $month ===

                12

            ) {

                return [

                    'year' =>

                        $year + 1,



                    'period' =>

                        '01-A',

                ];

            }





            return [

                'year' =>

                    $year,



                'period' =>

                    str_pad(

                        $month + 1,

                        2,

                        '0',

                        STR_PAD_LEFT

                    )

                    . '-A',

            ];

        }





        /*

        |--------------------------------------------------------------------------

        | MONTHLY

        |--------------------------------------------------------------------------

        */



        $month =

            (int)

            $period;





        if (

            $month >=

            12

        ) {

            return [

                'year' =>

                    $year + 1,



                'period' =>

                    '01',

            ];

        }





        return [

            'year' =>

                $year,



            'period' =>

                str_pad(

                    $month + 1,

                    2,

                    '0',

                    STR_PAD_LEFT

                ),

        ];

    }





    /*

    |--------------------------------------------------------------------------

    | BUILD FORECAST BASIS

    |--------------------------------------------------------------------------

    */



   private function buildBasisPayload(

    Crop $crop,

    $previousRecords,

    int $targetYear,

    string $targetPeriod

): array {

    $observations = $previousRecords

        ->map(function ($record) {

            return [

                'year' => (int) $record['year'],



                'period_code' =>

                    (string) $record['period'],



                'actual_value' => round(

                    (float) $record['actual_value'],

                    2

                ),

            ];

        })

        ->values()

        ->all();





    return [

        'sma_period' =>

            $this->smaPeriod,



        'interval' =>

            $this->getScheduleLabel(

                $crop->category

            ),



        'target_year' =>

            $targetYear,



        'target_period_code' =>

            $targetPeriod,



        'observations' =>

            $observations,



        'forecast_value' => round(

            (float) $previousRecords->avg(

                'actual_value'

            ),

            2

        ),

    ];

}





    /*

    |--------------------------------------------------------------------------

    | FORECAST KEY

    |--------------------------------------------------------------------------

    */



    private function makeForecastKey(

        int $year,

        string $period

    ): string {

        return

            $year

            . '|'

            . $period;

    }





    /*

    |--------------------------------------------------------------------------

    | REMOVE OBSOLETE FORECASTS

    |--------------------------------------------------------------------------

    */



    private function deleteObsoleteForecasts(

        Crop $crop,

        array $validForecastKeys

    ): void {

        $forecasts =

            ForecastResult::query()

                ->where(

                    'crop_id',

                    $crop->id

                )

                ->where(

                    'forecast_type',

                    'Harvest Forecast'

                )

                ->get();





        foreach (

            $forecasts as $forecast

        ) {

            $isValid =

                collect(

                    $validForecastKeys

                )->contains(

                    function (

                        $key

                    ) use (

                        $forecast

                    ) {

                        return

                            (string)

                            $forecast->month ===

                                (string)

                                $key[

                                    'month'

                                ]

                            &&

                            (int)

                            $forecast->year ===

                                (int)

                                $key[

                                    'year'

                                ];

                    }

                );





            if (!$isValid) {

                $forecast->delete();

            }

        }

    }

}