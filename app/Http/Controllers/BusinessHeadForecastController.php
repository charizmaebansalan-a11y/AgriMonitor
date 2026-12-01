<?php


namespace App\Http\Controllers;


use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;


class BusinessHeadForecastController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();


        if (!$user) {
            return redirect('/login');
        }


        /*
        |--------------------------------------------------------------------------
        | Crops With Existing Forecast Results
        |--------------------------------------------------------------------------
        |
        | Only crops that already have generated forecast results are shown.
        | This prevents crops with insufficient harvest history from appearing
        | as if they should already have a forecast.
        |
        */


        $availableCrops = DB::table(
            'forecast_results'
        )
            ->join(
                'crops',
                'forecast_results.crop_id',
                '=',
                'crops.id'
            )
            ->where(
                'crops.is_active',
                1
            )
            ->select(
                'crops.id',
                'crops.name',
                'crops.category',
                'crops.unit'
            )
            ->distinct()
            ->orderBy(
    'crops.name'
)
->get();


        /*
        |--------------------------------------------------------------------------
        | Selected Crop
        |--------------------------------------------------------------------------
        */


        $requestedCropId =
            $request->input('crop_id');


        $selectedCrop = null;


        if ($requestedCropId) {
            $selectedCrop =
                $availableCrops->firstWhere(
                    'id',
                    (int) $requestedCropId
                );
        }


        if (!$selectedCrop) {
            $selectedCrop =
                $availableCrops->first();
        }


        $selectedCropId =
            $selectedCrop?->id;


        /*
        |--------------------------------------------------------------------------
        | Forecast Period Sorting
        |--------------------------------------------------------------------------
        |
        | Supported examples:
        |
        | 1 / 2 / 3 ... 12
        | Q1 / Q2 / Q3 / Q4
        | H1 / H2
        | 05-A / 05-B
        | Annual
        |
        */


        $periodSortValue =
            function ($period) {
                $value = trim(
                    (string) $period
                );


                if (
                    strcasecmp(
                        $value,
                        'Annual'
                    ) === 0
                ) {
                    return 1200;
                }


                if (
                    preg_match(
                        '/^Q([1-4])$/i',
                        $value,
                        $matches
                    )
                ) {
                    return (
                        (int) $matches[1]
                    ) * 300;
                }


                if (
                    preg_match(
                        '/^H([1-2])$/i',
                        $value,
                        $matches
                    )
                ) {
                    return (
                        (int) $matches[1]
                    ) * 600;
                }


                if (
                    preg_match(
                        '/^(\d{1,2})-([AB])$/i',
                        $value,
                        $matches
                    )
                ) {
                    $month =
                        (int) $matches[1];


                    $half =
                        strtoupper(
                            $matches[2]
                        ) === 'A'
                            ? 10
                            : 20;


                    return (
                        $month * 100
                    ) + $half;
                }


                if (
                    ctype_digit(
                        $value
                    )
                ) {
                    return (
                        (int) $value
                    ) * 100;
                }


                $timestamp =
                    strtotime(
                        '1 '
                        . $value
                        . ' 2000'
                    );


                if (
                    $timestamp !== false
                ) {
                    return (
                        (int) date(
                            'n',
                            $timestamp
                        )
                    ) * 100;
                }


                return 9999;
            };


        /*
        |--------------------------------------------------------------------------
        | Forecast Records
        |--------------------------------------------------------------------------
        */


        $forecastRecords =
            collect();


        if ($selectedCropId) {
            $forecastRecords =
                DB::table(
                    'forecast_results'
                )
                    ->join(
                        'crops',
                        'forecast_results.crop_id',
                        '=',
                        'crops.id'
                    )
                    ->leftJoin(
                        'users',
                        'forecast_results.generated_by',
                        '=',
                        'users.id'
                    )
                    ->where(
                        'forecast_results.crop_id',
                        $selectedCropId
                    )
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
                        'forecast_results.created_at',
                        'crops.name as crop',
                        'crops.category',
                        'crops.unit',
                        'users.name as generated_by'
                    )
                    ->get()
                    ->map(
                        function ($record) use (
                            $periodSortValue
                        ) {
                            return [
                                'id' =>
                                    $record->id,


                                'crop_id' =>
                                    $record->crop_id,


                                'crop' =>
                                    $record->crop,


                                'category' =>
                                    $record->category,


                                'unit' =>
                                    $record->unit,


                                'forecast_type' =>
                                    $record->forecast_type,


                                'period_code' =>
                                    (string)
                                    $record->month,


                                'year' =>
                                    (int)
                                    $record->year,


                                'forecast_value' =>
                                    (float)
                                    $record->forecast_value,


                                'actual_value' =>
                                    $record->actual_value
                                    !== null
                                        ? (float)
                                            $record->actual_value
                                        : null,


                                'error_margin' =>
                                    $record->error_margin
                                    !== null
                                        ? (float)
                                            $record->error_margin
                                        : null,


                                'model' =>
                                    $record->model,


                                'generated_by' =>
                                    $record->generated_by
                                    ?? 'System',


                                'created_at' =>
                                    $record->created_at,


                                'sort_value' =>
                                    (
                                        (int)
                                        $record->year
                                        * 10000
                                    )
                                    +
                                    $periodSortValue(
                                        $record->month
                                    ),
                            ];
                        }
                    )
                    ->sortByDesc(
                        'sort_value'
                    )
                    ->values();
        }


        /*
        |--------------------------------------------------------------------------
        | Forecast Statistics
        |--------------------------------------------------------------------------
        */


        $latestForecast =
            $forecastRecords->first();


        $averageMape =
            $forecastRecords
                ->whereNotNull(
                    'error_margin'
                )
                ->avg(
                    'error_margin'
                );


        $forecastStats = [
            'totalForecasts' =>
                $forecastRecords->count(),


            'latestForecast' =>
                $latestForecast,


            'averageMape' =>
                $averageMape !== null
                    ? round(
                        $averageMape,
                        2
                    )
                    : null,


            'model' =>
                $latestForecast['model']
                ?? 'SMA',
        ];


        /*
        |--------------------------------------------------------------------------
        | Chart Data
        |--------------------------------------------------------------------------
        */


        $chartData =
            $forecastRecords
                ->sortBy(
                    'sort_value'
                )
                ->values()
                ->map(
                    function ($record) {
                        return [
                            'period_code' =>
                                $record[
                                    'period_code'
                                ],


                            'year' =>
                                $record[
                                    'year'
                                ],


                            'forecast' =>
                                $record[
                                    'forecast_value'
                                ],


                            'actual' =>
                                $record[
                                    'actual_value'
                                ],


                            'mape' =>
                                $record[
                                    'error_margin'
                                ],
                        ];
                    }
                );


        /*
        |--------------------------------------------------------------------------
        | Clean Internal Sort Field
        |--------------------------------------------------------------------------
        */


        $forecastRecords =
            $forecastRecords
                ->map(
                    function ($record) {
                        unset(
                            $record[
                                'sort_value'
                            ]
                        );


                        return $record;
                    }
                )
                ->values();


        /*
        |--------------------------------------------------------------------------
        | Response
        |--------------------------------------------------------------------------
        */


        return Inertia::render(
            'Dashboard/BusinessHeadForecastResults',
            [
                'businessHead' => [
                    'name' =>
                        $user->name,


                    'email' =>
                        $user->email,


                    'role' =>
                        'Business Office Head',
                ],


                'forecastRecords' =>
                    $forecastRecords,


                'forecastStats' =>
                    $forecastStats,


                'chartData' =>
                    $chartData,


                'availableCrops' =>
                    $availableCrops,


                'selectedCrop' =>
                    $selectedCrop
                        ? [
                            'id' =>
                                $selectedCrop->id,


                            'name' =>
                                $selectedCrop->name,


                            'category' =>
                                $selectedCrop->category,


                            'unit' =>
                                $selectedCrop->unit,
                        ]
                        : null,


                'filters' => [
                    'crop_id' =>
                        $selectedCropId,
                ],
            ]
        );
    }
}