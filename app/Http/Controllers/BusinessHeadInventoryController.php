<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class BusinessHeadInventoryController extends Controller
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
        $movementType = $request->input(
            'movement_type'
        );

        $baseQuery = DB::table(
            'inventory_movements'
        )
            ->join(
                'crops',
                'inventory_movements.crop_id',
                '=',
                'crops.id'
            )
            ->leftJoin(
                'users',
                'inventory_movements.recorded_by',
                '=',
                'users.id'
            );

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
                        )
                        ->orWhere(
                            'inventory_movements.remarks',
                            'like',
                            "%{$search}%"
                        );
                }
            );
        }

        if ($year) {
            $baseQuery->whereYear(
                'inventory_movements.movement_date',
                $year
            );
        }

        if ($month) {
            $baseQuery->whereMonth(
                'inventory_movements.movement_date',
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
                'inventory_movements.crop_id',
                $cropId
            );
        }

        if ($movementType) {
            $baseQuery->where(
                'inventory_movements.movement_type',
                $movementType
            );
        }

        $inventoryRecords = (clone $baseQuery)
            ->select(
                'inventory_movements.id',
                'inventory_movements.crop_id',
                'inventory_movements.movement_type',
                'inventory_movements.quantity',
                'inventory_movements.unit',
                'inventory_movements.production_entry_id',
                'inventory_movements.movement_date',
                'inventory_movements.remarks',
                'crops.name as crop',
                'crops.category',
                'users.name as recorded_by'
            )
            ->orderByDesc(
                'inventory_movements.movement_date'
            )
            ->orderByDesc(
                'inventory_movements.id'
            )
            ->get()
            ->map(function ($record) {
                return [
                    'id' => $record->id,

                    'crop_id' =>
                        $record->crop_id,

                    'crop' =>
                        $record->crop,

                    'category' =>
                        $record->category,

                    'movement_type' =>
                        $record->movement_type,

                    'quantity' =>
                        (float) $record->quantity,

                    'unit' =>
                        $record->unit,

                    'production_entry_id' =>
                        $record->production_entry_id,

                    'movement_date' =>
                        $record->movement_date,

                    'recorded_by' =>
                        $record->recorded_by
                        ?? 'Unknown User',

                    'remarks' =>
                        $record->remarks,
                ];
            });

        $isStockIn = function ($record) {
            $type = strtoupper(
                trim($record['movement_type'])
            );

            return in_array(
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
            );
        };

        $isStockOut = function ($record) {
            $type = strtoupper(
                trim($record['movement_type'])
            );

            return in_array(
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
            );
        };

        $totalStockIn = $inventoryRecords
    ->filter($isStockIn)
    ->count();

$totalStockOut = $inventoryRecords
    ->filter($isStockOut)
    ->count();

$netMovement =
    $totalStockIn - $totalStockOut;

        $movementTypes = DB::table(
            'inventory_movements'
        )
            ->select('movement_type')
            ->distinct()
            ->orderBy('movement_type')
            ->pluck('movement_type')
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

        $years = DB::table(
            'inventory_movements'
        )
            ->selectRaw(
                'YEAR(movement_date) as year'
            )
            ->distinct()
            ->orderByDesc('year')
            ->pluck('year')
            ->filter()
            ->values();

        return Inertia::render(
            'Dashboard/BusinessHeadInventory',
            [
                'businessHead' => [
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' =>
                        'Business Office Head',
                ],

                'inventoryRecords' =>
                    $inventoryRecords,

                'inventoryStats' => [
                    'recordCount' =>
                        $inventoryRecords->count(),

                    'totalStockIn' =>
                        $totalStockIn,

                    'totalStockOut' =>
                        $totalStockOut,

                    'netMovement' =>
                        $netMovement,
                ],

                'filterOptions' => [
                    'categories' =>
                        $categories,

                    'crops' =>
                        $crops,

                    'years' =>
                        $years,

                    'movementTypes' =>
                        $movementTypes,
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

                    'movement_type' =>
                        $movementType,
                ],
            ]
        );
    }
}