<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use App\Models\ProductionEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class BusinessHeadHarvestRecordsController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        $search = trim(
            (string) $request->input('search', '')
        );

        $year = $request->input('year');
        $month = $request->input('month');
        $category = $request->input('category');
        $cropId = $request->input('crop_id');

        /*
        |--------------------------------------------------------------------------
        | Base Harvest Query
        |--------------------------------------------------------------------------
        */

        $baseQuery = ProductionEntry::query()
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

        /*
        |--------------------------------------------------------------------------
        | Filters
        |--------------------------------------------------------------------------
        */

        if ($search !== '') {
            $baseQuery->where(
                function ($query) use ($search) {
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

        /*
        |--------------------------------------------------------------------------
        | Harvest Records
        |--------------------------------------------------------------------------
        |
        | Pricing now comes exclusively from crop_pricing.
        |
        | Rule:
        | - Use the most recent crop price whose effective month is on or
        |   before the harvest month.
        | - Therefore, if a price was entered in June and no new price was
        |   entered in July, the June price remains applicable in July.
        |
        | production_entries.price_per_unit and total_value are no longer read.
        |
        */

        $harvestRecords = (clone $baseQuery)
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
                        ->from('crop_pricing as pricing')
                        ->select(
                            'pricing.price_per_unit'
                        )
                        ->whereColumn(
                            'pricing.crop_id',
                            'production_entries.crop_id'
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
            ->selectSub(
                function ($query) {
                    $query
                        ->from('crop_pricing as pricing')
                        ->selectRaw(
                            "
                            CASE
                                WHEN pricing.year =
                                    YEAR(production_entries.entry_date)
                                AND pricing.month =
                                    MONTHNAME(production_entries.entry_date)
                                THEN 'Monthly Crop Price'
                                ELSE 'Latest Effective Price'
                            END
                            "
                        )
                        ->whereColumn(
                            'pricing.crop_id',
                            'production_entries.crop_id'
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
                'price_source'
            )
            ->orderByDesc(
                'production_entries.entry_date'
            )
            ->orderByDesc(
                'production_entries.id'
            )
            ->get()
            ->map(function ($record) {
                $pricePerUnit =
                    $record->applicable_price !== null
                        ? (float)
                            $record->applicable_price
                        : null;

                $totalValue =
                    $pricePerUnit !== null
                        ? (float) $record->quantity
                            * $pricePerUnit
                        : null;

                return [
                    'id' =>
                        $record->id,

                    'crop_id' =>
                        $record->crop_id,

                    'crop' =>
                        $record->crop,

                    'category' =>
                        $record->category,

                    'entry_date' =>
                        $record->entry_date,

                    'quantity' =>
                        (float)
                        $record->quantity,

                    'unit' =>
                        $record->unit,

                    /*
                     * These response property names remain unchanged
                     * for frontend compatibility.
                     *
                     * They are calculated values, not columns from
                     * production_entries.
                     */
                    'price_per_unit' =>
                        $pricePerUnit,

                    'total_value' =>
                        $totalValue,

                    'price_source' =>
                        $pricePerUnit !== null
                            ? (
                                $record->price_source
                                ?? 'Latest Effective Price'
                            )
                            : 'No Price',

                    'encoded_by' =>
                        $record->encoded_by
                        ?? 'Unknown Staff',

                    'has_price' =>
                        $pricePerUnit !== null,
                ];
            });

        /*
        |--------------------------------------------------------------------------
        | Harvest Statistics
        |--------------------------------------------------------------------------
        */

        $totalEstimatedValue =
            $harvestRecords->sum(
                function ($record) {
                    return $record['total_value']
                        ?? 0;
                }
            );

        $recordsWithoutPrice =
            $harvestRecords
                ->where('has_price', false)
                ->count();

        $averageHarvestValue =
            $harvestRecords
                ->whereNotNull('total_value')
                ->avg('total_value');

        /*
        |--------------------------------------------------------------------------
        | Filter Options
        |--------------------------------------------------------------------------
        */

        $categories = Crop::query()
            ->where('is_active', 1)
            ->select('category')
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->filter()
            ->values();

        $crops = Crop::query()
            ->where('is_active', 1)
            ->orderBy('category')
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'category',
                'unit',
            ]);

        $years = ProductionEntry::query()
            ->where('status', 'Validated')
            ->where('entry_type', 'Harvest')
            ->selectRaw(
                'YEAR(entry_date) as year'
            )
            ->distinct()
            ->orderByDesc('year')
            ->pluck('year');

        /*
        |--------------------------------------------------------------------------
        | Response
        |--------------------------------------------------------------------------
        */

        return Inertia::render(
            'Dashboard/BusinessHeadHarvestRecords',
            [
                'businessHead' => [
                    'name' =>
                        $user->name,

                    'email' =>
                        $user->email,

                    'role' =>
                        'Business Office Head',
                ],

                'harvestRecords' =>
                    $harvestRecords,

                'harvestStats' => [
                    'recordCount' =>
                        $harvestRecords->count(),

                    'totalEstimatedValue' =>
                        $totalEstimatedValue,

                    'averageHarvestValue' =>
                        $averageHarvestValue ?? 0,

                    'recordsWithoutPrice' =>
                        $recordsWithoutPrice,
                ],

                'filterOptions' => [
                    'categories' =>
                        $categories,

                    'crops' =>
                        $crops,

                    'years' =>
                        $years,
                ],

                'filters' => [
                    'search' =>
                        $search,

                    'year' =>
                        $year,

                    'month' =>
                        $month,

                    'category' =>
                        $category,

                    'crop_id' =>
                        $cropId,
                ],
            ]
        );
    }
}