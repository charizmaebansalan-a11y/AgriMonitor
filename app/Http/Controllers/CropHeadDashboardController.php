<?php

namespace App\Http\Controllers;

use App\Models\ProductionEntry;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class CropHeadDashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }


        $currentMonth = now()->month;
        $currentYear = now()->year;


        /*
        |--------------------------------------------------------------------------
        | DASHBOARD RECORD STATISTICS
        |--------------------------------------------------------------------------
        |
        | Record counts are used because production entries may use different
        | units such as kg, pcs, nut, or other crop-specific measurements.
        |--------------------------------------------------------------------------
        */

        $pendingValidation =
            ProductionEntry::query()
                ->where(
                    'status',
                    'Pending'
                )
                ->count();


        $plantingThisMonth =
            ProductionEntry::query()
                ->where(
                    'status',
                    'Validated'
                )
                ->where(
                    'entry_type',
                    'Planting'
                )
                ->whereMonth(
                    'entry_date',
                    $currentMonth
                )
                ->whereYear(
                    'entry_date',
                    $currentYear
                )
                ->count();


        $harvestThisMonth =
            ProductionEntry::query()
                ->where(
                    'status',
                    'Validated'
                )
                ->where(
                    'entry_type',
                    'Harvest'
                )
                ->whereMonth(
                    'entry_date',
                    $currentMonth
                )
                ->whereYear(
                    'entry_date',
                    $currentYear
                )
                ->count();


        $mortalityThisMonth =
            ProductionEntry::query()
                ->where(
                    'status',
                    'Validated'
                )
                ->where(
                    'entry_type',
                    'Mortality'
                )
                ->whereMonth(
                    'entry_date',
                    $currentMonth
                )
                ->whereYear(
                    'entry_date',
                    $currentYear
                )
                ->count();


        /*
        |--------------------------------------------------------------------------
        | PLANTING ACTIVITY BY COMMODITY
        |--------------------------------------------------------------------------
        |
        | Record counts are used instead of combining physical quantities from
        | crop categories that may use different measurement units.
        |--------------------------------------------------------------------------
        */

        $plantingByCommodity =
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
                    'Planting'
                )
                ->select(
                    'crops.category as category',

                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    )
                )
                ->groupBy(
                    'crops.category'
                )
                ->orderBy(
                    'crops.category'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'category' =>
                            $item->category,

                        'records' =>
                            (int)
                            $item->records,
                    ];
                });


        /*
        |--------------------------------------------------------------------------
        | MONTHLY HARVEST ACTIVITY
        |--------------------------------------------------------------------------
        |
        | Dashboard focuses on the current year.
        | Record counts are used so harvest quantities with incompatible units
        | are not combined.
        |--------------------------------------------------------------------------
        */

        $monthlyHarvestTrend =
            ProductionEntry::query()
                ->where(
                    'status',
                    'Validated'
                )
                ->where(
                    'entry_type',
                    'Harvest'
                )
                ->whereYear(
                    'entry_date',
                    $currentYear
                )
                ->select(
                    DB::raw(
                        'MONTHNAME(entry_date) as month'
                    ),

                    DB::raw(
                        'MONTH(entry_date) as month_number'
                    ),

                    DB::raw(
                        'COUNT(id) as records'
                    )
                )
                ->groupBy(
                    'month',
                    'month_number'
                )
                ->orderBy(
                    'month_number'
                )
                ->get()
                ->map(
                    function ($item) use (
                        $currentYear
                    ) {
                        return [
                            'month' =>
                                $item->month,

                            'month_number' =>
                                (int)
                                $item->month_number,

                            'period' =>
                                $item->month
                                . ' '
                                . $currentYear,

                            'records' =>
                                (int)
                                $item->records,
                        ];
                    }
                );


        /*
        |--------------------------------------------------------------------------
        | VALIDATED ENTRY TYPE DISTRIBUTION
        |--------------------------------------------------------------------------
        */

        $entryTypeSummary =
            ProductionEntry::query()
                ->where(
                    'status',
                    'Validated'
                )
                ->whereIn(
                    'entry_type',
                    [
                        'Planting',
                        'Harvest',
                        'Mortality',
                    ]
                )
                ->select(
                    'entry_type as type',

                    DB::raw(
                        'COUNT(id) as records'
                    )
                )
                ->groupBy(
                    'entry_type'
                )
                ->orderBy(
                    'entry_type'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'type' =>
                            $item->type,

                        'records' =>
                            (int)
                            $item->records,
                    ];
                });


        /*
        |--------------------------------------------------------------------------
        | RECENT PENDING VALIDATION ENTRIES
        |--------------------------------------------------------------------------
        */

        $pendingEntries =
            ProductionEntry::query()
                ->with([
                    'crop',
                    'encoder',
                ])
                ->where(
                    'status',
                    'Pending'
                )
                ->latest(
                    'entry_date'
                )
                ->latest(
                    'id'
                )
                ->take(5)
                ->get()
                ->map(function ($entry) {
                    return [
                        'id' =>
                            $entry->id,

                        'crop' =>
                            $entry->crop?->name
                            ?? 'No Crop',

                        'category' =>
                            $entry->crop?->category
                            ?? 'No Category',

                        'entry_type' =>
                            $entry->entry_type,

                        'quantity' =>
                            (float)
                            $entry->quantity,

                        'unit' =>
                            $entry->unit
                            ?: 'Unspecified',

                        'submitted_by' =>
                            $entry->encoder?->name
                            ?? 'Unknown Staff',

                        'date' =>
                            $entry->entry_date,

                        'status' =>
                            $entry->status,
                    ];
                });


        /*
        |--------------------------------------------------------------------------
        | RETURN DASHBOARD
        |--------------------------------------------------------------------------
        */

        return Inertia::render(
            'Dashboard/CropHead',
            [
                'cropHead' => [
                    'name' =>
                        $user->name,

                    'email' =>
                        $user->email,

                    'role' =>
                        'Crop Department Head',
                ],


                'dashboardStats' => [
                    'pendingValidation' =>
                        $pendingValidation,

                    'plantingThisMonth' =>
                        $plantingThisMonth,

                    'harvestThisMonth' =>
                        $harvestThisMonth,

                    'mortalityThisMonth' =>
                        $mortalityThisMonth,

                    'plantingByCommodity' =>
                        $plantingByCommodity,

                    'monthlyHarvestTrend' =>
                        $monthlyHarvestTrend,

                    'entryTypeSummary' =>
                        $entryTypeSummary,

                    'currentYear' =>
                        $currentYear,
                ],


                'pendingEntries' =>
                    $pendingEntries,
            ]
        );
    }
}