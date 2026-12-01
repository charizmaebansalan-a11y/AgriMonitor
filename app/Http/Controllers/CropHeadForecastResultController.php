<?php

namespace App\Http\Controllers;

use App\Models\ForecastResult;
use App\Services\ForecastService;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CropHeadForecastResultController extends Controller
{
    public function index(
        ForecastService $forecastService
    ) {
        /*
        |--------------------------------------------------------------------------
        | REFRESH FORECAST RESULTS
        |--------------------------------------------------------------------------
        */

        $forecastService
            ->generateSmaForecasts();


        $user =
            Auth::user();


        /*
        |--------------------------------------------------------------------------
        | LOAD FORECASTS
        |--------------------------------------------------------------------------
        */

        $forecastModels =
            ForecastResult::with(
                'crop'
            )
                ->where(
                    'forecast_type',
                    'Harvest Forecast'
                )
                ->get();


        /*
        |--------------------------------------------------------------------------
        | BUILD FORECAST BASIS ONCE PER CROP
        |--------------------------------------------------------------------------
        */

        $basisMaps = [];


        foreach (
            $forecastModels
                ->pluck('crop')
                ->filter()
                ->unique('id')
            as $crop
        ) {
            $basisMaps[
                $crop->id
            ] =
                $forecastService
                    ->getForecastBasisMap(
                        $crop
                    );
        }


        /*
        |--------------------------------------------------------------------------
        | FORMAT RESULTS
        |--------------------------------------------------------------------------
        */

        $results =
            $forecastModels
                ->map(
                    function (
                        $result
                    ) use (
                        $forecastService,
                        $basisMaps
                    ) {
                        $crop =
                            $result->crop;


                        $basisKey =
                            $result->year
                            . '|'
                            . $result->month;


                        $basis =
                            $basisMaps[
                                $result->crop_id
                            ][
                                $basisKey
                            ]
                            ?? null;


                        if (
                            $basis
                        ) {
                            $basis[
                                'target_period'
                            ] =
                                $this->formatPeriod(
                                    $basis[
                                        'target_period_code'
                                    ]
                                );


                            $basis[
                                'observations'
                            ] =
                                collect(
                                    $basis[
                                        'observations'
                                    ]
                                )
                                    ->map(
                                        function (
                                            $observation
                                        ) {
                                            return [
                                                ...$observation,

                                                'period' =>
                                                    $this->formatPeriod(
                                                        $observation[
                                                            'period_code'
                                                        ]
                                                    ),
                                            ];
                                        }
                                    )
                                    ->values()
                                    ->all();
                        }


                        return [
                            'id' =>
                                $result->id,

                            'crop_id' =>
                                $result->crop_id,

                            'crop' =>
                                $crop?->name
                                ?? 'No Crop',

                            'category' =>
                                $crop?->category
                                ?? 'Uncategorized',

                            'unit' =>
                                $crop?->unit
                                ?? 'Unspecified',

                            'forecast_type' =>
                                $result->forecast_type,

                            'period' =>
                                $this->formatPeriod(
                                    $result->month
                                ),

                            'period_code' =>
                                $result->month,

                            'period_order' =>
                                $this->periodOrder(
                                    $result->month
                                ),

                            'year' =>
                                (int)
                                $result->year,

                            'forecast_value' =>
                                (float)
                                $result->forecast_value,

                            'actual_value' =>
                                $result->actual_value !==
                                null
                                    ? (float)
                                      $result->actual_value
                                    : null,

                            /*
                            |--------------------------------------------------------------------------
                            | This is APE for one evaluated forecast period.
                            |--------------------------------------------------------------------------
                            */

                            'ape' =>
                                $result->error_margin !==
                                null
                                    ? (float)
                                      $result->error_margin
                                    : null,

                            /*
                            |--------------------------------------------------------------------------
                            | Retained only for backward compatibility if another page still
                            | reads "mape".
                            |--------------------------------------------------------------------------
                            */

                            'mape' =>
                                $result->error_margin !==
                                null
                                    ? (float)
                                      $result->error_margin
                                    : null,

                            'model' =>
                                $result->model,

                            'interval' =>
                                $forecastService
                                    ->getScheduleLabel(
                                        $crop?->category
                                    ),

                            'basis' =>
                                $basis,

                            'is_future_forecast' =>
                                $result->actual_value ===
                                null,
                        ];
                    }
                )
                ->sort(
                    function (
                        $a,
                        $b
                    ) {
                        if (
                            $a['year'] !==
                            $b['year']
                        ) {
                            return
                                $b['year']
                                <=>
                                $a['year'];
                        }

                        return
                            $b[
                                'period_order'
                            ]
                            <=>
                            $a[
                                'period_order'
                            ];
                    }
                )
                ->values();


        /*
        |--------------------------------------------------------------------------
        | OVERALL MAPE
        |--------------------------------------------------------------------------
        |
        | Mean of all available APE values.
        |--------------------------------------------------------------------------
        */

        $evaluatedErrors =
            $results
                ->pluck('ape')
                ->filter(
                    fn ($value) =>
                        $value !== null
                );


        $overallMape =
            $evaluatedErrors
                ->isNotEmpty()
                    ? round(
                        $evaluatedErrors
                            ->avg(),
                        2
                    )
                    : null;


        return Inertia::render(
            'Dashboard/CropHeadForecastResults',
            [
                'cropHead' => [
                    'name' =>
                        $user?->name,

                    'email' =>
                        $user?->email,

                    'role' =>
                        'Crop Department Head',
                ],


                'forecastStats' => [
                    'totalForecasts' =>
                        $results->count(),

                    'evaluatedForecasts' =>
                        $evaluatedErrors
                            ->count(),

                    'overallMape' =>
                        $overallMape,

                    'model' =>
                        '3-Period SMA',
                ],


                'forecastResults' =>
                    $results,
            ]
        );
    }


    /*
    |--------------------------------------------------------------------------
    | PERIOD DISPLAY
    |--------------------------------------------------------------------------
    */

    private function formatPeriod(
        ?string $period
    ): string {
        if (!$period) {
            return 'N/A';
        }


        if (
            $period ===
            'Annual'
        ) {
            return 'Annual';
        }


        if (
            preg_match(
                '/^Q[1-4]$/',
                $period
            )
        ) {
            return $period;
        }


        if (
            preg_match(
                '/^H[1-2]$/',
                $period
            )
        ) {
            return
                $period ===
                    'H1'
                    ? 'First Half'
                    : 'Second Half';
        }


        if (
            preg_match(
                '/^\d{2}-[AB]$/',
                $period
            )
        ) {
            [
                $month,
                $half,
            ] =
                explode(
                    '-',
                    $period
                );


            $monthName =
                date(
                    'F',
                    mktime(
                        0,
                        0,
                        0,
                        (int)
                        $month,
                        1
                    )
                );


            return
                $monthName
                . (
                    $half ===
                        'A'
                        ? ' 1–15'
                        : ' 16–End'
                );
        }


        if (
            preg_match(
                '/^\d{1,2}$/',
                $period
            )
        ) {
            $month =
                (int)
                $period;


            if (
                $month >= 1 &&
                $month <= 12
            ) {
                return date(
                    'F',
                    mktime(
                        0,
                        0,
                        0,
                        $month,
                        1
                    )
                );
            }
        }


        return $period;
    }


    /*
    |--------------------------------------------------------------------------
    | PERIOD SORT ORDER
    |--------------------------------------------------------------------------
    */

    private function periodOrder(
        ?string $period
    ): int {
        if (!$period) {
            return 0;
        }


        if (
            $period ===
            'Annual'
        ) {
            return 1;
        }


        if (
            preg_match(
                '/^Q([1-4])$/',
                $period,
                $matches
            )
        ) {
            return
                (int)
                $matches[1];
        }


        if (
            preg_match(
                '/^H([1-2])$/',
                $period,
                $matches
            )
        ) {
            return
                (int)
                $matches[1];
        }


        if (
            preg_match(
                '/^(\d{2})-([AB])$/',
                $period,
                $matches
            )
        ) {
            $month =
                (int)
                $matches[1];


            $half =
                $matches[2] ===
                    'A'
                    ? 1
                    : 2;


            return
                ($month * 2)
                + $half;
        }


        if (
            is_numeric(
                $period
            )
        ) {
            return
                (int)
                $period;
        }


        return 0;
    }
}