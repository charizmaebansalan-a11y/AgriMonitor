<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use App\Models\InventoryMovement;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class CropHeadInventoryMovementController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        $validatedFilters = $request->validate([
    'from_date' => [
        'nullable',
        'date',
    ],

    'to_date' => [
        'nullable',
        'date',
        ...($request->filled('from_date')
            ? ['after_or_equal:from_date']
            : []),
    ],
]);

        $fromDate =
            $validatedFilters['from_date']
            ?? null;

        $toDate =
            $validatedFilters['to_date']
            ?? null;


        /*
        |--------------------------------------------------------------------------
        | INVENTORY MOVEMENT RECORDS
        |--------------------------------------------------------------------------
        */

        $movementQuery =
            InventoryMovement::with([
                'crop',
                'recorder',
            ]);

        $this->applyDateRange(
            $movementQuery,
            $fromDate,
            $toDate
        );

        $movements =
            $movementQuery
                ->latest('movement_date')
                ->latest('id')
                ->get()
                ->map(function ($movement) {
                    return [
                        'id' =>
                            $movement->id,

                        'date' =>
                            $movement->movement_date,

                        'crop' =>
                            $movement->crop?->name
                            ?? 'No Crop',

                        'category' =>
                            $movement->crop?->category
                            ?? 'No Category',

                        'movement_type' =>
                            strtoupper(
                                $movement->movement_type
                            ),

                        'quantity' =>
                            (float)
                            $movement->quantity,

                        'unit' =>
                            $movement->unit
                            ?: 'Unspecified',

                        'source' =>
                            $movement->remarks,

                        'recorded_by' =>
                            $movement->recorder?->name
                            ?? 'System',
                    ];
                });


        /*
        |--------------------------------------------------------------------------
        | SUMMARY COUNTS
        |--------------------------------------------------------------------------
        */

        $stockInRecords =
            $this->movementCount(
                'IN',
                $fromDate,
                $toDate
            );

        $stockOutRecords =
            $this->movementCount(
                'OUT',
                $fromDate,
                $toDate
            );

        $returnRecords =
            $this->movementCount(
                'RETURN',
                $fromDate,
                $toDate
            );


        $totalMovementQuery =
            InventoryMovement::query();

        $this->applyDateRange(
            $totalMovementQuery,
            $fromDate,
            $toDate
        );

        $totalMovements =
            $totalMovementQuery->count();


        /*
        |--------------------------------------------------------------------------
        | MOST ACTIVE CROP
        |--------------------------------------------------------------------------
        */

        $mostActiveCropQuery =
            InventoryMovement::query()
                ->join(
                    'crops',
                    'inventory_movements.crop_id',
                    '=',
                    'crops.id'
                );

        $this->applyDateRange(
            $mostActiveCropQuery,
            $fromDate,
            $toDate
        );

        $mostActiveCrop =
            $mostActiveCropQuery
                ->select(
                    'crops.name as crop',

                    DB::raw(
                        'COUNT(inventory_movements.id) as total_records'
                    )
                )
                ->groupBy(
                    'crops.id',
                    'crops.name'
                )
                ->orderByDesc(
                    'total_records'
                )
                ->orderBy(
                    'crops.name'
                )
                ->first();


        /*
        |--------------------------------------------------------------------------
        | TOTALS BY UNIT
        |--------------------------------------------------------------------------
        */

        $stockInTotalsByUnit =
            $this->totalsByUnit(
                'IN',
                $fromDate,
                $toDate
            );

        $stockOutTotalsByUnit =
            $this->totalsByUnit(
                'OUT',
                $fromDate,
                $toDate
            );

        $returnTotalsByUnit =
            $this->totalsByUnit(
                'RETURN',
                $fromDate,
                $toDate
            );


        /*
        |--------------------------------------------------------------------------
        | MONTHLY MOVEMENT TREND
        |--------------------------------------------------------------------------
        |
        | Record counts are used because movement quantities may use
        | different physical units.
        |--------------------------------------------------------------------------
        */

        $monthlyTrendQuery =
            InventoryMovement::query();

        $this->applyDateRange(
            $monthlyTrendQuery,
            $fromDate,
            $toDate
        );

        $monthlyMovementTrend =
            $monthlyTrendQuery
                ->select(
                    DB::raw(
                        'YEAR(movement_date) as year'
                    ),

                    DB::raw(
                        'MONTH(movement_date) as month_number'
                    ),

                    DB::raw(
                        'MONTHNAME(movement_date) as month'
                    ),

                    DB::raw(
                        "
                        SUM(
                            CASE
                                WHEN movement_type = 'IN'
                                THEN 1
                                ELSE 0
                            END
                        ) as stock_in
                        "
                    ),

                    DB::raw(
                        "
                        SUM(
                            CASE
                                WHEN movement_type = 'OUT'
                                THEN 1
                                ELSE 0
                            END
                        ) as stock_out
                        "
                    ),

                    DB::raw(
                        "
                        SUM(
                            CASE
                                WHEN movement_type = 'RETURN'
                                THEN 1
                                ELSE 0
                            END
                        ) as stock_return
                        "
                    )
                )
                ->groupBy(
                    'year',
                    'month_number',
                    'month'
                )
                ->orderBy(
                    'year'
                )
                ->orderBy(
                    'month_number'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'year' =>
                            (int)
                            $item->year,

                        'month' =>
                            $item->month,

                        'month_number' =>
                            (int)
                            $item->month_number,

                        'period' =>
                            $item->month
                            . ' '
                            . $item->year,

                        'stock_in' =>
                            (int)
                            $item->stock_in,

                        'stock_out' =>
                            (int)
                            $item->stock_out,

                        'stock_return' =>
                            (int)
                            $item->stock_return,
                    ];
                });


        /*
        |--------------------------------------------------------------------------
        | MOVEMENT TYPE DISTRIBUTION
        |--------------------------------------------------------------------------
        */

        $movementSummaryQuery =
            InventoryMovement::query();

        $this->applyDateRange(
            $movementSummaryQuery,
            $fromDate,
            $toDate
        );

        $movementTypeSummary =
            $movementSummaryQuery
                ->select(
                    'movement_type',

                    DB::raw(
                        'COUNT(inventory_movements.id) as total_records'
                    )
                )
                ->groupBy(
                    'movement_type'
                )
                ->orderBy(
                    'movement_type'
                )
                ->get()
                ->map(function ($item) {
                    return [
                        'movement_type' =>
                            strtoupper(
                                $item->movement_type
                            ),

                        'total_records' =>
                            (int)
                            $item->total_records,
                    ];
                });


                /*
|--------------------------------------------------------------------------
| INVENTORY CROP OPTIONS AND CURRENT BALANCES
|--------------------------------------------------------------------------
*/

$movementTotalsByCropUnit =
    InventoryMovement::query()
        ->select(
            'crop_id',
            'unit',

            DB::raw("
                SUM(
                    CASE
                        WHEN movement_type = 'IN'
                        THEN quantity
                        ELSE 0
                    END
                ) as total_in
            "),

            DB::raw("
                SUM(
                    CASE
                        WHEN movement_type = 'OUT'
                        THEN quantity
                        ELSE 0
                    END
                ) as total_out
            "),

            DB::raw("
                SUM(
                    CASE
                        WHEN movement_type = 'RETURN'
                        THEN quantity
                        ELSE 0
                    END
                ) as total_return
            ")
        )
        ->groupBy(
            'crop_id',
            'unit'
        )
        ->get()
        ->keyBy(function ($item) {
            return $item->crop_id
                . '|'
                . $item->unit;
        });

$inventoryCrops =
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
        ])
        ->map(function ($crop) use (
            $movementTotalsByCropUnit
        ) {
            $key =
                $crop->id
                . '|'
                . $crop->unit;

            $totals =
                $movementTotalsByCropUnit
                    ->get($key);

            $totalIn =
                (float) (
                    $totals?->total_in
                    ?? 0
                );

            $totalOut =
                (float) (
                    $totals?->total_out
                    ?? 0
                );

            $totalReturn =
                (float) (
                    $totals?->total_return
                    ?? 0
                );

            return [
                'id' =>
                    $crop->id,

                'name' =>
                    $crop->name,

                'category' =>
                    $crop->category,

                'unit' =>
                    $crop->unit,

                'available_quantity' =>
                    max(
                        0,
                        $totalIn
                            + $totalReturn
                            - $totalOut
                    ),

                'returnable_quantity' =>
                    max(
                        0,
                        $totalOut
                            - $totalReturn
                    ),
            ];
        });

        /*
        |--------------------------------------------------------------------------
        | RETURN PAGE
        |--------------------------------------------------------------------------
        */

        return Inertia::render(
            'Dashboard/CropHeadInventoryMovement',
            [
                'cropHead' => [
                    'name' =>
                        $user->name,

                    'email' =>
                        $user->email,

                    'role' =>
                        'Crop Department Head',
                ],

                'movements' =>
    $movements,

'inventoryCrops' =>
    $inventoryCrops,

'filters' => [
                    'from_date' =>
                        $fromDate,

                    'to_date' =>
                        $toDate,
                ],

                'inventoryStats' => [
                    'stockInRecords' =>
                        $stockInRecords,

                    'stockOutRecords' =>
                        $stockOutRecords,

                    'returnRecords' =>
                        $returnRecords,

                    'totalMovements' =>
                        $totalMovements,

                    'mostActiveCrop' =>
                        $mostActiveCrop?->crop
                        ?? 'No data',

                    'mostActiveCropRecords' =>
                        (int) (
                            $mostActiveCrop
                                ?->total_records
                            ?? 0
                        ),

                    'stockInTotalsByUnit' =>
                        $stockInTotalsByUnit,

                    'stockOutTotalsByUnit' =>
                        $stockOutTotalsByUnit,

                    'returnTotalsByUnit' =>
                        $returnTotalsByUnit,
                ],

                'inventoryCharts' => [
                    'monthlyMovementTrend' =>
                        $monthlyMovementTrend,

                    'movementTypeSummary' =>
                        $movementTypeSummary,
                ],
            ]
        );
    }

    /*
|--------------------------------------------------------------------------
| RECORD INVENTORY OUT / RETURN
|--------------------------------------------------------------------------
*/

public function store(Request $request)
{
    $user = Auth::user();

    if (!$user) {
        return redirect('/login');
    }

    $validated = $request->validate([
        'movement_type' => [
            'required',
            'in:OUT,RETURN',
        ],

        'crop_id' => [
            'required',
            'integer',
            'exists:crops,id',
        ],

        'quantity' => [
            'required',
            'numeric',
            'gt:0',
        ],

        'movement_date' => [
            'required',
            'date',
        ],

        'remarks' => [
            'required',
            'string',
            'max:1000',
        ],
    ]);

    return DB::transaction(
        function () use ($validated, $user) {

            $crop = Crop::whereKey($validated['crop_id'])
                ->lockForUpdate()
                ->firstOrFail();

            if (!$crop->is_active) {
                return back()
                    ->withErrors([
                        'crop_id' => 'The selected crop is no longer active.',
                    ])
                    ->withInput();
            }

            /*
            |--------------------------------------------------------------------------
            | GET CURRENT INVENTORY TOTALS
            |--------------------------------------------------------------------------
            */

            $totals = InventoryMovement::query()
                ->where('crop_id', $crop->id)
                ->where('unit', $crop->unit)
                ->selectRaw("
                    COALESCE(
                        SUM(
                            CASE
                                WHEN movement_type = 'IN'
                                THEN quantity
                                ELSE 0
                            END
                        ),
                        0
                    ) as total_in,

                    COALESCE(
                        SUM(
                            CASE
                                WHEN movement_type = 'OUT'
                                THEN quantity
                                ELSE 0
                            END
                        ),
                        0
                    ) as total_out,

                    COALESCE(
                        SUM(
                            CASE
                                WHEN movement_type = 'RETURN'
                                THEN quantity
                                ELSE 0
                            END
                        ),
                        0
                    ) as total_return
                ")
                ->first();

            $totalIn = (float) (
                $totals?->total_in ?? 0
            );

            $totalOut = (float) (
                $totals?->total_out ?? 0
            );

            $totalReturn = (float) (
                $totals?->total_return ?? 0
            );

            /*
            |--------------------------------------------------------------------------
            | AVAILABLE INVENTORY
            |--------------------------------------------------------------------------
            */

            $availableQuantity = max(
                0,
                $totalIn
                    + $totalReturn
                    - $totalOut
            );

            /*
            |--------------------------------------------------------------------------
            | RETURNABLE QUANTITY
            |--------------------------------------------------------------------------
            */

            $returnableQuantity = max(
                0,
                $totalOut
                    - $totalReturn
            );

            $quantity = (float) $validated['quantity'];

            /*
            |--------------------------------------------------------------------------
            | VALIDATE INVENTORY OUT
            |--------------------------------------------------------------------------
            */

            if (
                $validated['movement_type'] === 'OUT'
                && $quantity > $availableQuantity
            ) {
                return back()
                    ->withErrors([
                        'quantity' =>
                            'Inventory OUT cannot exceed the available quantity of '
                            . number_format($availableQuantity, 2)
                            . ' '
                            . $crop->unit
                            . '.',
                    ])
                    ->withInput();
            }

            /*
            |--------------------------------------------------------------------------
            | VALIDATE INVENTORY RETURN
            |--------------------------------------------------------------------------
            */

            if (
                $validated['movement_type'] === 'RETURN'
                && $quantity > $returnableQuantity
            ) {
                return back()
                    ->withErrors([
                        'quantity' =>
                            'Inventory RETURN cannot exceed the outstanding OUT quantity of '
                            . number_format($returnableQuantity, 2)
                            . ' '
                            . $crop->unit
                            . '.',
                    ])
                    ->withInput();
            }

            /*
            |--------------------------------------------------------------------------
            | SAVE MOVEMENT
            |--------------------------------------------------------------------------
            */

            InventoryMovement::create([
                'crop_id' => $crop->id,
                'movement_type' => $validated['movement_type'],
                'quantity' => $quantity,
                'unit' => $crop->unit,
                'production_entry_id' => null,
                'recorded_by' => $user->id,
                'movement_date' => $validated['movement_date'],
                'remarks' => $validated['remarks'],
            ]);

            return back()->with(
                'success',
                'Inventory '
                    . $validated['movement_type']
                    . ' recorded successfully.'
            );
        },
        3
    );
}

    /*
    |--------------------------------------------------------------------------
    | DATE RANGE
    |--------------------------------------------------------------------------
    */

    private function applyDateRange(
        $query,
        ?string $fromDate,
        ?string $toDate
    ): void {
        if ($fromDate) {
            $query->whereDate(
                'inventory_movements.movement_date',
                '>=',
                $fromDate
            );
        }

        if ($toDate) {
            $query->whereDate(
                'inventory_movements.movement_date',
                '<=',
                $toDate
            );
        }
    }


    /*
    |--------------------------------------------------------------------------
    | MOVEMENT COUNT
    |--------------------------------------------------------------------------
    */

    private function movementCount(
        string $movementType,
        ?string $fromDate,
        ?string $toDate
    ): int {
        $query =
            InventoryMovement::query()
                ->where(
                    'movement_type',
                    $movementType
                );

        $this->applyDateRange(
            $query,
            $fromDate,
            $toDate
        );

        return $query->count();
    }


    /*
    |--------------------------------------------------------------------------
    | TOTALS BY UNIT
    |--------------------------------------------------------------------------
    */

    private function totalsByUnit(
        string $movementType,
        ?string $fromDate,
        ?string $toDate
    ) {
        $query =
            InventoryMovement::query()
                ->where(
                    'movement_type',
                    $movementType
                );

        $this->applyDateRange(
            $query,
            $fromDate,
            $toDate
        );

        return $query
            ->select(
                'unit',

                DB::raw(
                    'SUM(quantity) as quantity'
                ),

                DB::raw(
                    'COUNT(inventory_movements.id) as records'
                )
            )
            ->groupBy(
                'unit'
            )
            ->orderBy(
                'unit'
            )
            ->get()
            ->map(function ($item) {
                return [
                    'unit' =>
                        $item->unit
                        ?: 'Unspecified',

                    'quantity' =>
                        (float)
                        $item->quantity,

                    'records' =>
                        (int)
                        $item->records,
                ];
            });
    }
}