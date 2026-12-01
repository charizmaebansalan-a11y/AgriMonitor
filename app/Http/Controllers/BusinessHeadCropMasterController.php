<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class BusinessHeadCropMasterController extends Controller
{
        private function normalizeUnit(string $unit): string
    {
        $unit = strtolower(trim($unit));

        return match ($unit) {
            'per kilo', 'per kg', 'kilo', 'kilogram', 'kilograms' => 'kg',
            'per piece', 'per pcs', 'piece', 'pieces' => 'pcs',
            'per nut' => 'nut',
            default => $unit,
        };
    }

    private function authorizeBusinessHead(): void
    {
        abort_unless(
            Auth::check() && (int) Auth::user()->role_id === 3,
            403
        );
    }

    public function index(Request $request)
    {
        $this->authorizeBusinessHead();

        $search = trim((string) $request->input('search', ''));

        $query = Crop::query();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%")
                    ->orWhere('unit', 'like', "%{$search}%");
            });
        }

        $crops = $query
            ->orderBy('category')
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'category',
                'unit',
                'is_active',
            ]);

        $categories = Crop::query()
            ->whereNotNull('category')
            ->where('category', '<>', '')
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->values();

        $units = Crop::query()
            ->whereNotNull('unit')
            ->where('unit', '<>', '')
            ->distinct()
            ->orderBy('unit')
            ->pluck('unit')
            ->values();

        $cropIds = $crops->pluck('id');

        $productionCounts = DB::table('production_entries')
            ->whereIn('crop_id', $cropIds)
            ->select('crop_id')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('crop_id')
            ->pluck('total', 'crop_id');

        $inventoryCounts = DB::table('inventory_movements')
            ->whereIn('crop_id', $cropIds)
            ->select('crop_id')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('crop_id')
            ->pluck('total', 'crop_id');

        $pricingCounts = DB::table('crop_pricing')
            ->whereIn('crop_id', $cropIds)
            ->select('crop_id')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('crop_id')
            ->pluck('total', 'crop_id');

        $records = $crops->map(function ($crop) use (
            $productionCounts,
            $inventoryCounts,
            $pricingCounts
        ) {
            return [
                'id' => $crop->id,
                'name' => $crop->name,
                'category' => $crop->category,
                'unit' => $crop->unit,
                'is_active' => (bool) $crop->is_active,
                'dependencies' => [
                    'production' => (int) ($productionCounts[$crop->id] ?? 0),
                    'inventory' => (int) ($inventoryCounts[$crop->id] ?? 0),
                    'pricing' => (int) ($pricingCounts[$crop->id] ?? 0),
                ],
            ];
        });

        return Inertia::render(
            'Dashboard/BusinessHeadCropMaster',
            [
                'businessHead' => [
                    'name' => Auth::user()->name,
                    'email' => Auth::user()->email,
                    'role' => 'Business Office Head',
                ],
                'crops' => $records,
                'categories' => $categories,
                'units' => $units,
                'filters' => [
                    'search' => $search,
                ],
            ]
        );
    }

    public function update(Request $request, Crop $crop)
    {
        $this->authorizeBusinessHead();

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('crops', 'name')->ignore($crop->id),
            ],
            'category' => [
                'required',
                'string',
                'max:255',
            ],
            'unit' => [
                'required',
                'string',
                'max:255',
            ],
        ]);

        $name = trim($validated['name']);
$category = trim($validated['category']);
$unit = $this->normalizeUnit($validated['unit']);

        if ($name === '' || $category === '' || $unit === '') {
            throw ValidationException::withMessages([
                'name' => 'Crop name, category, and unit cannot be empty.',
            ]);
        }

        DB::transaction(function () use (
            $crop,
            $name,
            $category,
            $unit
        ) {
            $lockedCrop = Crop::query()
                ->whereKey($crop->id)
                ->lockForUpdate()
                ->firstOrFail();

           $unitChanged = $unit !== trim((string) $lockedCrop->unit);
$categoryChanged = $category !== trim((string) $lockedCrop->category);

if ($unitChanged || $categoryChanged) {
                $hasProduction = DB::table('production_entries')
                    ->where('crop_id', $lockedCrop->id)
                    ->exists();

                $hasInventory = DB::table('inventory_movements')
                    ->where('crop_id', $lockedCrop->id)
                    ->exists();

                $hasPricing = DB::table('crop_pricing')
                    ->where('crop_id', $lockedCrop->id)
                    ->exists();

                if ($hasProduction || $hasInventory || $hasPricing) {
    throw ValidationException::withMessages([
        $unitChanged ? 'unit' : 'category' =>
            'This crop has related records. Changes to its unit or category '
            . 'are restricted until historical data and forecasting '
            . 'dependencies are validated.',
    ]);
}
            }

            $lockedCrop->name = $name;
            $lockedCrop->category = $category;
            $lockedCrop->unit = $unit;
            $lockedCrop->save();
        });

        return redirect()
            ->route('business-head.crop-master')
            ->with('success', 'Crop information updated successfully.');
    }
}