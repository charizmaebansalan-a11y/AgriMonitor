<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Crop;
use App\Models\ProductionEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class CropHeadAnalyticsController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        $year = $request->input('year');
        $month = $request->input('month');
        $category = $request->input('category');
        $cropId = $request->input('crop_id');
        $entryType = $request->input('entry_type');

        /*
        |--------------------------------------------------------------------------
        | Base Analytics Query
        |--------------------------------------------------------------------------
        |
        | Only validated production entries are included.
        |
        */

        $baseQuery = ProductionEntry::query()
            ->join(
                'crops',
                'production_entries.crop_id',
                '=',
                'crops.id'
            )
            ->where(
                'production_entries.status',
                'Validated'
            );

        if ($year) {
            $baseQuery->whereYear(
                'production_entries.entry_date',
                $year
            );
        }

        if ($month) {
            $baseQuery->whereMonth(
                'production_entries.entry_date',
                $month
            );
        }

        if ($category) {
            $baseQuery->where(
                'crops.category',
                $category
            );
        }

        if ($cropId) {
            $baseQuery->where(
                'production_entries.crop_id',
                $cropId
            );
        }

        if ($entryType) {
            $baseQuery->where(
                'production_entries.entry_type',
                $entryType
            );
        }

        $filteredEntries = clone $baseQuery;

        /*
        |--------------------------------------------------------------------------
        | Determine Measurement Context
        |--------------------------------------------------------------------------
        |
        | Quantities must not be combined and presented as though kg, pcs,
        | nuts, or other measurement units are equivalent.
        |
        */

        $unitsInSelection = (clone $filteredEntries)
            ->select('production_entries.unit')
            ->whereNotNull('production_entries.unit')
            ->where(
                'production_entries.unit',
                '<>',
                ''
            )
            ->distinct()
            ->pluck('production_entries.unit')
            ->values();

        $hasSingleUnit =
            $unitsInSelection->count() === 1;

        $selectedUnit =
            $hasSingleUnit
                ? $unitsInSelection->first()
                : null;

        /*
        |--------------------------------------------------------------------------
        | Overview Statistics
        |--------------------------------------------------------------------------
        */

        $productionRecords = (clone $filteredEntries)
            ->where(
                'production_entries.entry_type',
                'Production'
            )
            ->count();

        $harvestRecords = (clone $filteredEntries)
            ->where(
                'production_entries.entry_type',
                'Harvest'
            )
            ->count();

        $mortalityRecords = (clone $filteredEntries)
            ->where(
                'production_entries.entry_type',
                'Mortality'
            )
            ->count();

        $validatedRecords =
            (clone $filteredEntries)->count();

        /*
        |--------------------------------------------------------------------------
        | Quantities by Entry Type and Unit
        |--------------------------------------------------------------------------
        |
        | These values are grouped by unit so incompatible measurements are
        | never silently added together.
        |
        */

        $productionTotalsByUnit =
            (clone $filteredEntries)
                ->where(
                    'production_entries.entry_type',
                    'Production'
                )
                ->select(
                    'production_entries.unit',
                    DB::raw(
                        'SUM(production_entries.quantity) as quantity'
                    ),
                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    )
                )
                ->groupBy(
                    'production_entries.unit'
                )
                ->orderBy(
                    'production_entries.unit'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'unit' =>
                            $item->unit
                            ?: 'Unspecified',

                        'quantity' =>
                            (float) $item->quantity,

                        'records' =>
                            (int) $item->records,
                    ];
                });

        $harvestTotalsByUnit =
            (clone $filteredEntries)
                ->where(
                    'production_entries.entry_type',
                    'Harvest'
                )
                ->select(
                    'production_entries.unit',
                    DB::raw(
                        'SUM(production_entries.quantity) as quantity'
                    ),
                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    )
                )
                ->groupBy(
                    'production_entries.unit'
                )
                ->orderBy(
                    'production_entries.unit'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'unit' =>
                            $item->unit
                            ?: 'Unspecified',

                        'quantity' =>
                            (float) $item->quantity,

                        'records' =>
                            (int) $item->records,
                    ];
                });

        $mortalityTotalsByUnit =
            (clone $filteredEntries)
                ->where(
                    'production_entries.entry_type',
                    'Mortality'
                )
                ->select(
                    'production_entries.unit',
                    DB::raw(
                        'SUM(production_entries.quantity) as quantity'
                    ),
                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    )
                )
                ->groupBy(
                    'production_entries.unit'
                )
                ->orderBy(
                    'production_entries.unit'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'unit' =>
                            $item->unit
                            ?: 'Unspecified',

                        'quantity' =>
                            (float) $item->quantity,

                        'records' =>
                            (int) $item->records,
                    ];
                });

        /*
        |--------------------------------------------------------------------------
        | Production by Crop
        |--------------------------------------------------------------------------
        |
        | Unit is included because crop quantities can use different
        | measurements.
        |
        */

        $productionByCrop =
            (clone $filteredEntries)
                ->where(
                    'production_entries.entry_type',
                    'Production'
                )
                ->select(
                    'crops.name as crop',
                    'production_entries.unit',
                    DB::raw(
                        'SUM(production_entries.quantity) as quantity'
                    ),
                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    )
                )
                ->groupBy(
                    'crops.name',
                    'production_entries.unit'
                )
                ->orderByDesc('quantity')
                ->get()
                ->map(function ($item) {
                    return [
                        'crop' => $item->crop,

                        'unit' =>
                            $item->unit
                            ?: 'Unspecified',

                        'quantity' =>
                            (float) $item->quantity,

                        'records' =>
                            (int) $item->records,
                    ];
                });

        /*
        |--------------------------------------------------------------------------
        | Harvest by Crop
        |--------------------------------------------------------------------------
        */

        $harvestByCrop =
            (clone $filteredEntries)
                ->where(
                    'production_entries.entry_type',
                    'Harvest'
                )
                ->select(
                    'crops.name as crop',
                    'production_entries.unit',
                    DB::raw(
                        'SUM(production_entries.quantity) as quantity'
                    ),
                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    )
                )
                ->groupBy(
                    'crops.name',
                    'production_entries.unit'
                )
                ->orderByDesc('quantity')
                ->get()
                ->map(function ($item) {
                    return [
                        'crop' => $item->crop,

                        'unit' =>
                            $item->unit
                            ?: 'Unspecified',

                        'quantity' =>
                            (float) $item->quantity,

                        'records' =>
                            (int) $item->records,
                    ];
                });

        /*
        |--------------------------------------------------------------------------
        | Monthly Production Trend
        |--------------------------------------------------------------------------
        |
        | YEAR is included in the grouping so January 2023, January 2024,
        | January 2025, etc. remain separate periods.
        |
        */

        $monthlyProductionTrend =
            (clone $filteredEntries)
                ->where(
                    'production_entries.entry_type',
                    'Production'
                )
                ->select(
                    DB::raw(
                        'YEAR(production_entries.entry_date) as year'
                    ),
                    DB::raw(
                        'MONTH(production_entries.entry_date) as month_number'
                    ),
                    DB::raw(
                        'MONTHNAME(production_entries.entry_date) as month'
                    ),
                    'production_entries.unit',
                    DB::raw(
                        'SUM(production_entries.quantity) as quantity'
                    ),
                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    )
                )
                ->groupBy(
                    'year',
                    'month_number',
                    'month',
                    'production_entries.unit'
                )
                ->orderBy('year')
                ->orderBy('month_number')
                ->get()
                ->map(function ($item) {
                    return [
                        'year' =>
                            (int) $item->year,

                        'month' =>
                            $item->month,

                        'month_number' =>
                            (int) $item->month_number,

                        'period' =>
                            $item->month
                            . ' '
                            . $item->year,

                        'unit' =>
                            $item->unit
                            ?: 'Unspecified',

                        'quantity' =>
                            (float) $item->quantity,

                        'records' =>
                            (int) $item->records,
                    ];
                });

        /*
        |--------------------------------------------------------------------------
        | Monthly Harvest Trend
        |--------------------------------------------------------------------------
        */

        $monthlyHarvestTrend =
            (clone $filteredEntries)
                ->where(
                    'production_entries.entry_type',
                    'Harvest'
                )
                ->select(
                    DB::raw(
                        'YEAR(production_entries.entry_date) as year'
                    ),
                    DB::raw(
                        'MONTH(production_entries.entry_date) as month_number'
                    ),
                    DB::raw(
                        'MONTHNAME(production_entries.entry_date) as month'
                    ),
                    'production_entries.unit',
                    DB::raw(
                        'SUM(production_entries.quantity) as quantity'
                    ),
                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    )
                )
                ->groupBy(
                    'year',
                    'month_number',
                    'month',
                    'production_entries.unit'
                )
                ->orderBy('year')
                ->orderBy('month_number')
                ->get()
                ->map(function ($item) {
                    return [
                        'year' =>
                            (int) $item->year,

                        'month' =>
                            $item->month,

                        'month_number' =>
                            (int) $item->month_number,

                        'period' =>
                            $item->month
                            . ' '
                            . $item->year,

                        'unit' =>
                            $item->unit
                            ?: 'Unspecified',

                        'quantity' =>
                            (float) $item->quantity,

                        'records' =>
                            (int) $item->records,
                    ];
                });

        /*
        |--------------------------------------------------------------------------
        | Entry Type Summary
        |--------------------------------------------------------------------------
        |
        | Record counts are the safe comparison when multiple units are in
        | the selected dataset.
        |
        */

        $entryTypeSummary =
            (clone $filteredEntries)
                ->select(
                    'production_entries.entry_type as type',
                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    )
                )
                ->groupBy(
                    'production_entries.entry_type'
                )
                ->orderBy(
                    'production_entries.entry_type'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'type' =>
                            $item->type,

                        'records' =>
                            (int) $item->records,
                    ];
                });

        /*
        |--------------------------------------------------------------------------
        | Category Summary
        |--------------------------------------------------------------------------
        |
        | We compare categories using record count instead of adding
        | incompatible crop measurement units.
        |
        */

        $categorySummary =
            (clone $filteredEntries)
                ->select(
                    'crops.category as category',
                    DB::raw(
                        'COUNT(production_entries.id) as records'
                    )
                )
                ->groupBy(
                    'crops.category'
                )
                ->orderByDesc('records')
                ->get()
                ->map(function ($item) {
                    return [
                        'category' =>
                            $item->category,

                        'records' =>
                            (int) $item->records,
                    ];
                });

        /*
        |--------------------------------------------------------------------------
        | Latest Validated Records
        |--------------------------------------------------------------------------
        */

        $latestRecords =
            (clone $baseQuery)
                ->leftJoin(
                    'users',
                    'production_entries.encoded_by',
                    '=',
                    'users.id'
                )
                ->select(
                    'production_entries.id',
                    'production_entries.entry_date',
                    'production_entries.entry_type',
                    'production_entries.quantity',
                    'production_entries.unit',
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
                ->take(10)
                ->get();

        /*
        |--------------------------------------------------------------------------
        | Filter Options
        |--------------------------------------------------------------------------
        */

        $years = ProductionEntry::query()
            ->where('status', 'Validated')
            ->select(
                DB::raw(
                    'YEAR(entry_date) as year'
                )
            )
            ->distinct()
            ->orderByDesc('year')
            ->pluck('year')
            ->filter()
            ->values();

        $categories = Crop::query()
            ->where('is_active', 1)
            ->select('category')
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->filter()
            ->values();

        /*
         * Alphabetical crop dropdown.
         * Category filtering still happens in the frontend.
         */
        $crops = Crop::query()
            ->where('is_active', 1)
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'category',
                'unit',
            ]);

        return Inertia::render(
            'Dashboard/CropHeadAnalytics',
            [
                'cropHead' => [
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' =>
                        'Crop Department Head',
                ],

                'filters' => [
                    'year' => $year,
                    'month' => $month,
                    'category' => $category,
                    'crop_id' => $cropId,
                    'entry_type' => $entryType,
                ],

                'filterOptions' => [
                    'years' => $years,
                    'categories' => $categories,
                    'crops' => $crops,
                ],

                'analytics' => [
                    /*
                     * Safe overview values.
                     */
                    'productionRecords' =>
                        $productionRecords,

                    'harvestRecords' =>
                        $harvestRecords,

                    'mortalityRecords' =>
                        $mortalityRecords,

                    'validatedRecords' =>
                        $validatedRecords,

                    /*
                     * Measurement context.
                     */
                    'hasSingleUnit' =>
                        $hasSingleUnit,

                    'selectedUnit' =>
                        $selectedUnit,

                    'unitsInSelection' =>
                        $unitsInSelection,

                    /*
                     * Unit-aware quantities.
                     */
                    'productionTotalsByUnit' =>
                        $productionTotalsByUnit,

                    'harvestTotalsByUnit' =>
                        $harvestTotalsByUnit,

                    'mortalityTotalsByUnit' =>
                        $mortalityTotalsByUnit,

                    /*
                     * Charts / analytics.
                     */
                    'productionByCrop' =>
                        $productionByCrop,

                    'harvestByCrop' =>
                        $harvestByCrop,

                    'monthlyProductionTrend' =>
                        $monthlyProductionTrend,

                    'monthlyHarvestTrend' =>
                        $monthlyHarvestTrend,

                    'entryTypeSummary' =>
                        $entryTypeSummary,

                    'categorySummary' =>
                        $categorySummary,

                    'latestRecords' =>
                        $latestRecords,
                ],
            ]
        );
    }
}