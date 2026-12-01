<?php


namespace App\Http\Controllers;


use App\Models\Crop;
use App\Models\CropPricing;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;


class BusinessHeadCropPricingController extends Controller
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

    private const MONTHS = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
    ];


    public function index(Request $request)
    {
        $user = Auth::user();


        if (!$user) {
            return redirect('/login');
        }


        $search = trim(
            (string) $request->input(
                'search',
                ''
            )
        );


       $validatedDates = $request->validate([
    'date_from' => ['nullable', 'date_format:Y-m-d'],
    'date_to' => ['nullable', 'date_format:Y-m-d'],
]);

$dateFrom = $validatedDates['date_from'] ?? null;
$dateTo = $validatedDates['date_to'] ?? null;

if ($dateFrom && $dateTo && $dateFrom > $dateTo) {
    throw ValidationException::withMessages([
        'date_to' => 'To Date cannot be earlier than From Date.',
    ]);
}


        /*
        |--------------------------------------------------------------------------
        | Pricing Records
        |--------------------------------------------------------------------------
        */


        $pricingQuery =
            CropPricing::query()
                ->with([
                    'crop:id,name,category,unit',
                    'encoder:id,name',
                ]);


        if ($search !== '') {
            $pricingQuery->whereHas(
                'crop',
                function ($query) use (
                    $search
                ) {
                    $query
                        ->where(
                            'name',
                            'like',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'category',
                            'like',
                            "%{$search}%"
                        );
                }
            );
        }


       // Pricing has an effective month and year, not an exact day.
// Include a record when its effective month overlaps the range.
$effectiveMonthStart = "
    STR_TO_DATE(
        CONCAT(
            crop_pricing.year,
            '-',
            crop_pricing.month,
            '-01'
        ),
        '%Y-%M-%d'
    )
";

if ($dateFrom) {
    $pricingQuery->whereRaw(
        "LAST_DAY($effectiveMonthStart) >= ?",
        [$dateFrom]
    );
}

if ($dateTo) {
    $pricingQuery->whereRaw(
        "$effectiveMonthStart <= ?",
        [$dateTo]
    );
}


        $pricingRecords =
            $pricingQuery
                ->orderByDesc('year')
                ->orderByRaw(
                    "FIELD(
                        month,
                        'December',
                        'November',
                        'October',
                        'September',
                        'August',
                        'July',
                        'June',
                        'May',
                        'April',
                        'March',
                        'February',
                        'January'
                    )"
                )
                ->orderBy(
                    'crop_id'
                )
                ->get()
                ->map(
                    function ($pricing) {
                        return [
                            'id' =>
                                $pricing->id,


                            'crop_id' =>
                                $pricing->crop_id,


                            'crop' =>
                                $pricing
                                    ->crop?->name
                                ?? 'Unknown Crop',


                            'category' =>
                                $pricing
                                    ->crop?->category
                                ?? 'Uncategorized',


                            'crop_unit' =>
                                $pricing
                                    ->crop?->unit
                                ?? $pricing->unit,


                            'month' =>
                                $pricing->month,


                            'year' =>
                                (int)
                                $pricing->year,


                            'price_per_unit' =>
                                (float)
                                $pricing
                                    ->price_per_unit,


                            'unit' =>
                                $pricing->unit,


                            'remarks' =>
                                $pricing->remarks,


                            'encoded_by' =>
                                $pricing
                                    ->encoder?->name
                                ?? 'Unknown User',


                            'created_at' =>
    $pricing->created_at
        ? $pricing->created_at
            ->copy()
            ->setTimezone('Asia/Manila')
            ->format('Y-m-d H:i:s')
        : null,


                            'updated_at' =>
    $pricing->updated_at
        ? $pricing->updated_at
            ->copy()
            ->setTimezone('Asia/Manila')
            ->format('Y-m-d H:i:s')
        : null,
                        ];
                    }
                );


        /*
        |--------------------------------------------------------------------------
        | Active Crops
        |--------------------------------------------------------------------------
        */


        $crops =
            Crop::query()
                ->where(
                    'is_active',
                    1
                )
                ->orderBy(
                    'name'
                )
                ->get([
                    'id',
                    'name',
                    'category',
                    'unit',
                ]);


        /*
        |--------------------------------------------------------------------------
        | Available Years
        |--------------------------------------------------------------------------
        */

        // Unique units from the existing Crop Master List.
        $cropUnits = Crop::query()
            ->whereNotNull('unit')
            ->whereRaw("TRIM(unit) <> ''")
            ->selectRaw('TRIM(unit) AS unit')
            ->distinct()
            ->orderBy('unit')
            ->pluck('unit')
            ->values();

        $years =
            CropPricing::query()
                ->select('year')
                ->distinct()
                ->orderByDesc('year')
                ->pluck('year')
                ->filter()
                ->values();


        return Inertia::render(
            'Dashboard/BusinessHeadCropPricing',
            [
                'businessHead' => [
                    'name' =>
                        $user->name,


                    'email' =>
                        $user->email,


                    'role' =>
                        'Business Office Head',
                ],


                'pricingRecords' =>
                    $pricingRecords,


                'crops' =>
                    $crops,

                'cropUnits' =>
                    $cropUnits,


                'years' =>
                    $years,


                'months' =>
                    self::MONTHS,


               'filters' => [
    'search' => $search,
    'date_from' => $dateFrom,
    'date_to' => $dateTo,
],
            ]
        );
    }

public function storeNewCrop(Request $request)
{
    // Business Office Head only.
    // Based on the existing AGRIMONITOR role mapping.
    abort_unless(
        Auth::check() && (int) Auth::user()->role_id === 3,
        403
    );

    $validated = $request->validate([
        'name' => [
            'required',
            'string',
            'max:255',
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
        'month' => [
            'required',
            Rule::in(self::MONTHS),
        ],
        'year' => [
            'required',
            'integer',
            'min:2000',
            'max:2100',
        ],
        'price_per_unit' => [
            'required',
            'numeric',
            'min:0.01',
            'max:9999999999.99',
        ],
        'remarks' => [
            'nullable',
            'string',
            'max:2000',
        ],
    ]);

    $name = trim($validated['name']);
    $category = trim($validated['category']);
    $unit = $this->normalizeUnit($validated['unit']);
    

    if ($name === '' || $category === '' || $unit === '') {
        throw ValidationException::withMessages([
            'name' => 'Crop name, category, and unit are required.',
        ]);
    }

    DB::transaction(function () use (
        $validated,
        $name,
        $category,
        $unit
    ) {
        // Prevent duplicate crop names, including inactive crops.
        $existingCrop = Crop::query()
            ->whereRaw('LOWER(TRIM(name)) = ?', [
                mb_strtolower($name),
            ])
            ->lockForUpdate()
            ->first();

        if ($existingCrop) {
            throw ValidationException::withMessages([
                'name' => 'This crop is already registered. Please use the existing crop when setting its price.',
            ]);
        }

        $crop = Crop::create([
            'name' => $name,
            'category' => $category,
            'unit' => $unit,
            'is_active' => 1,
        ]);

        CropPricing::create([
            'crop_id' => $crop->id,
            'month' => $validated['month'],
            'year' => $validated['year'],
            'price_per_unit' => $validated['price_per_unit'],
            'unit' => $unit,
            'remarks' => $validated['remarks'] ?? null,
            'encoded_by' => Auth::id(),
        ]);
    });

    return redirect()
        ->route('business-head.crop-pricing')
        ->with('success', 'New crop and initial price saved successfully.');
}

    public function store(
        Request $request
    ) {
        $validated =
            $request->validate(
                [
                    'crop_id' => [
                        'required',
                        'integer',
                        'exists:crops,id',


                        Rule::unique(
                            'crop_pricing',
                            'crop_id'
                        )->where(
                            function (
                                $query
                            ) use (
                                $request
                            ) {
                                return $query
                                    ->where(
                                        'month',
                                        $request
                                            ->input(
                                                'month'
                                            )
                                    )
                                    ->where(
                                        'year',
                                        $request
                                            ->input(
                                                'year'
                                            )
                                    );
                            }
                        ),
                    ],


                    'month' => [
                        'required',
                        Rule::in(
                            self::MONTHS
                        ),
                    ],


                    'year' => [
                        'required',
                        'integer',
                        'min:2000',
                        'max:2100',
                    ],


                    'price_per_unit' => [
                        'required',
                        'numeric',
                        'min:0.01',
                        'max:9999999999.99',
                    ],


                    'remarks' => [
                        'nullable',
                        'string',
                        'max:2000',
                    ],
                ],
                [
                    'crop_id.unique' =>
                        'A price already exists for this crop and effective period.',
                ]
            );


        $crop =
            Crop::findOrFail(
                $validated[
                    'crop_id'
                ]
            );


        CropPricing::create([
            'crop_id' =>
                $validated[
                    'crop_id'
                ],


            'month' =>
                $validated[
                    'month'
                ],


            'year' =>
                $validated[
                    'year'
                ],


            'price_per_unit' =>
                $validated[
                    'price_per_unit'
                ],


            'unit' =>
                $crop->unit,


            'remarks' =>
                $validated[
                    'remarks'
                ] ?? null,


            'encoded_by' =>
                Auth::id(),
        ]);


        return back()->with(
            'success',
            'Crop price saved successfully.'
        );
    }


   public function update(
    Request $request,
    CropPricing $cropPricing
) {
    abort_unless(
        Auth::check() && (int) Auth::user()->role_id === 3,
        403
    );

    $validated = $request->validate([
        'crop_id' => [
            'required',
            'integer',
            'exists:crops,id',
            Rule::unique('crop_pricing', 'crop_id')
                ->ignore($cropPricing->id)
                ->where(function ($query) use ($request) {
                    return $query
                        ->where('month', $request->input('month'))
                        ->where('year', $request->input('year'));
                }),
        ],
        'month' => [
            'required',
            Rule::in(self::MONTHS),
        ],
        'year' => [
            'required',
            'integer',
            'min:2000',
            'max:2100',
        ],
        'price_per_unit' => [
            'required',
            'numeric',
            'min:0.01',
            'max:9999999999.99',
        ],
        'unit' => [
            'required',
            'string',
            'max:255',
        ],
        'remarks' => [
            'nullable',
            'string',
            'max:2000',
        ],
    ], [
        'crop_id.unique' =>
            'A price already exists for this crop and effective period.',
    ]);

    $unit = $this->normalizeUnit($validated['unit']);

    if ($unit === '') {
        throw ValidationException::withMessages([
            'unit' => 'Please enter a valid unit of measurement.',
        ]);
    }

       DB::transaction(function () use (
        $cropPricing,
        $validated,
        $unit
    ) {
        // Update only this pricing record.
        // Never change the crop master's unit here.
        $cropPricing->update([
            'crop_id' => $validated['crop_id'],
            'month' => $validated['month'],
            'year' => $validated['year'],
            'price_per_unit' => $validated['price_per_unit'],
            'unit' => $unit,
            'remarks' => $validated['remarks'] ?? null,
            'encoded_by' => Auth::id(),
        ]);
    });

    return back()->with(
        'success',
        'Crop pricing record updated successfully.'
    );
}


    public function destroy(
    CropPricing $cropPricing
) {
    $cropName =
        $cropPricing->crop?->name
        ?? 'Crop';


    $cropPricing->delete();


    return back()->with(
        'success',
        "{$cropName} pricing record deleted successfully."
    );
}
}