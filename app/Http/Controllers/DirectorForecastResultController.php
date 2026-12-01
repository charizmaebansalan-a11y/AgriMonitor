<?php

namespace App\Http\Controllers;

use App\Models\ForecastResult;
use App\Services\ForecastService;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DirectorForecastResultController extends Controller
{
    public function index(
        ForecastService $forecastService
    ) {
        $director = Auth::user();

        if (!$director) {
            return redirect('/login');
        }


        /*
        |--------------------------------------------------------------------------
        | VIEW-ONLY FORECAST RESULTS
        |--------------------------------------------------------------------------
        |
        | The Director does not generate forecasts here.
        | This page only reads forecast results already produced by the
        | Crop Department Head forecasting functionality.
        |--------------------------------------------------------------------------
        */

        $results =
            ForecastResult::with('crop')
                ->where(
                    'forecast_type',
                    'Harvest Forecast'
                )
                ->get()
                ->map(
                    function (
                        $result
                    ) use (
                        $forecastService
                    ) {
                        $crop =
                            $result->crop;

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
                                (string)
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
                            | error_margin stores one period's Absolute Percentage Error.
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
                            | Backward-compatible field.
                            |--------------------------------------------------------------------------
                            */

                            'mape' =>
                                $result->error_margin !==
                                null
                                    ? (float)
                                      $result->error_margin
                                    : null,

                            'model' =>
                                $result->model
                                ?? 'SMA',

                            'interval' =>
                                $forecastService
                                    ->getScheduleLabel(
                                        $crop?->category
                                    ),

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
        | OVERALL ERROR INFORMATION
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
            'Dashboard/DirectorForecastResults',
            [
                'director' => [
                    'name' =>
                        $director->name,

                    'email' =>
                        $director->email,

                    'role' =>
                        'Director',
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
        $period
    ): string {
        $period =
            (string)
            $period;


        if (
            $period ===
            'Annual'
        ) {
            return 'Annual';
        }


        if (
            in_array(
                $period,
                [
                    'Q1',
                    'Q2',
                    'Q3',
                    'Q4',
                ],
                true
            )
        ) {
            return $period;
        }


        if (
            $period ===
            'H1'
        ) {
            return 'First Half';
        }


        if (
            $period ===
            'H2'
        ) {
            return 'Second Half';
        }


        if (
            preg_match(
                '/^(\d{2})-([AB])$/',
                $period,
                $matches
            )
        ) {
            $monthNumber =
                (int)
                $matches[1];

            $half =
                $matches[2];


            $monthName =
                date(
                    'F',
                    mktime(
                        0,
                        0,
                        0,
                        $monthNumber,
                        1
                    )
                );


            return
                $half === 'A'
                    ? $monthName
                        . ' 1–15'
                    : $monthName
                        . ' 16–End';
        }


        if (
            ctype_digit(
                $period
            ) &&
            (int)
            $period >= 1 &&
            (int)
            $period <= 12
        ) {
            return date(
                'F',
                mktime(
                    0,
                    0,
                    0,
                    (int)
                    $period,
                    1
                )
            );
        }


        return $period;
    }


    /*
    |--------------------------------------------------------------------------
    | PERIOD SORT ORDER
    |--------------------------------------------------------------------------
    */

    private function periodOrder(
        $period
    ): int {
        $period =
            (string)
            $period;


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