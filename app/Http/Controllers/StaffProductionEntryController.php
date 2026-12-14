<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Crop;
use App\Models\ProductionEntry;
use App\Models\TaskAssignment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StaffProductionEntryController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        $selectedTask = null;
        $correctingEntry = null;

        if ($request->has('task')) {
            $assignment = TaskAssignment::with('task.crop')
                ->where('id', $request->task)
                ->where('user_id', $user->id)
                ->where('assignment_role', 'Encoder')
                ->where('status', 'In Progress')
                ->firstOrFail();

            $task = $assignment->task;
            $crop = $task?->crop;

            $selectedTask = [
                'assignment_id' => $assignment->id,
                'task_id' => $task?->id,
                'crop_id' => $crop?->id,
                'crop' => $crop?->name,
                'category' => $crop?->category,
                'entry_type' => $task?->task_type,
                'unit' => $crop?->unit ?? 'kg',
                'due_date' => $task?->due_date,
                'title' => $task?->title,
            ];
        }

        if ($request->has('correct')) {
            $alreadyCorrected = ProductionEntry::where('corrects_entry_id', $request->correct)->exists();

            if ($alreadyCorrected) {
                return redirect('/staff/production-entries')
                    ->with('error', 'A corrected entry has already been submitted for this rejected record.');
            }

            $entry = ProductionEntry::with('crop')
                ->where('id', $request->correct)
                ->where('encoded_by', $user->id)
                ->where('status', 'Rejected')
                ->firstOrFail();

            $correctingEntry = [
                'id' => $entry->id,
                'crop_id' => $entry->crop_id,
                'crop' => $entry->crop?->name,
                'category' => $entry->crop?->category,
                'entry_type' => $entry->entry_type,
                'quantity' => $entry->quantity,
                'unit' => $entry->unit,
                'cause' => $entry->cause,
                'entry_date' => $entry->entry_date,
                'remarks' => $entry->remarks,
                'rejection_reason' => $entry->rejection_reason,
            ];
        }

        $entries = ProductionEntry::with('crop')
            ->where('encoded_by', $user->id)
            ->latest()
            ->get()
            ->map(function ($entry) {
                $correctionSubmitted = ProductionEntry::where('corrects_entry_id', $entry->id)->exists();

                return [
                    'id' => $entry->id,
                    'corrects_entry_id' => $entry->corrects_entry_id,
                    'correction_submitted' => $correctionSubmitted,
                    'crop' => $entry->crop?->name ?? 'No Crop',
                    'entry_type' => $entry->entry_type,
                    'quantity' => $entry->quantity,
                    'unit' => $entry->unit,
                    'cause' => $entry->cause,
                    'status' => $entry->status,
                    'entry_date' => $entry->entry_date,
                    'remarks' => $entry->remarks,
                    'rejection_reason' => $entry->rejection_reason,
                ];
            });

        $crops = Crop::where('is_active', 1)
            ->orderBy('category')
            ->orderBy('name')
            ->get(['id', 'name', 'category', 'unit']);

        return Inertia::render('Dashboard/StaffProductionEntries', [
            'staff' => $this->staffData($user),
            'entries' => $entries,
            'crops' => $crops,
            'selectedTask' => $selectedTask,
            'correctingEntry' => $correctingEntry,
        ]);
    }

    public function store(Request $request)
{
    $user = Auth::user();

    if (!$user) {
        return redirect('/login');
    }

    $validated = $request->validate([
        'task_assignment_id' => 'nullable|exists:task_assignments,id',
        'corrects_entry_id' => 'nullable|exists:production_entries,id',
        'crop_id' => 'required|exists:crops,id',
        'entry_type' => 'required|in:Planting,Harvest,Mortality',
        'quantity' => 'required|numeric|min:0.01',
        'unit' => 'required|string|max:255',
        'cause' => 'nullable|string|max:255',
        'entry_date' => 'required|date',
        'remarks' => 'nullable|string',
    ]);

    return \Illuminate\Support\Facades\DB::transaction(
        function () use ($validated, $user) {

            $crop = Crop::whereKey($validated['crop_id'])
                ->lockForUpdate()
                ->firstOrFail();

            $normalizeUnit = static function ($value): string {
                $value = strtolower(trim((string) $value));

                return match ($value) {
                    'per kilo', 'per kg', 'kilo', 'kilogram', 'kilograms' => 'kg',
                    'per piece', 'per pcs', 'piece', 'pieces' => 'pcs',
                    'per nut' => 'nut',
                    default => $value,
                };
            };

            $masterUnit = $normalizeUnit($crop->unit);
            $submittedUnit = $normalizeUnit($validated['unit']);

            if ($submittedUnit !== $masterUnit) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'unit' => 'The selected unit does not match the Crop Master List. Please use the correct unit for this crop.',
                ]);
            }

            $validated['unit'] = $masterUnit;

            $assignment = null;
            $originalEntry = null;

            /*
            |--------------------------------------------------------------------------
            | CORRECTION OF REJECTED ENTRY
            |--------------------------------------------------------------------------
            */

            if (!empty($validated['corrects_entry_id'])) {
                $originalEntry = ProductionEntry::where(
                    'id',
                    $validated['corrects_entry_id']
                )
                    ->where('encoded_by', $user->id)
                    ->where('status', 'Rejected')
                    ->lockForUpdate()
                    ->firstOrFail();

                $alreadyCorrected = ProductionEntry::where(
                    'corrects_entry_id',
                    $originalEntry->id
                )->exists();

                if ($alreadyCorrected) {
                    return redirect('/staff/production-entries')
                        ->with(
                            'error',
                            'A corrected entry has already been submitted for this rejected record.'
                        );
                }

                if (
                    (int) $validated['crop_id'] !== (int) $originalEntry->crop_id
                    || $validated['entry_type'] !== $originalEntry->entry_type
                ) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'crop_id' => 'A corrected entry must retain the original crop and entry type.',
                    ]);
                }

                $validated['task_assignment_id'] =
                    $originalEntry->task_assignment_id;

                if ($originalEntry->task_assignment_id) {
                    $assignment = TaskAssignment::with('task.crop')
                        ->where('id', $originalEntry->task_assignment_id)
                        ->where('user_id', $user->id)
                        ->where('assignment_role', 'Encoder')
                        ->lockForUpdate()
                        ->firstOrFail();
                }

            } else {

                /*
                |--------------------------------------------------------------------------
                | NEW PRODUCTION ENTRY
                |--------------------------------------------------------------------------
                */

                if (!$crop->is_active) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'crop_id' => 'The selected crop is no longer active.',
                    ]);
                }

                if (!empty($validated['task_assignment_id'])) {
                    $assignment = TaskAssignment::with('task.crop')
                        ->where('id', $validated['task_assignment_id'])
                        ->where('user_id', $user->id)
                        ->where('assignment_role', 'Encoder')
                        ->where('status', 'In Progress')
                        ->lockForUpdate()
                        ->firstOrFail();

                } else {
                    $assignment = TaskAssignment::with('task.crop')
                        ->where('user_id', $user->id)
                        ->where('assignment_role', 'Encoder')
                        ->where('status', 'In Progress')
                        ->whereHas('task', function ($query) use ($validated) {
                            $query->where('crop_id', $validated['crop_id'])
                                ->where('task_type', $validated['entry_type']);
                        })
                        ->orderByDesc('id')
                        ->lockForUpdate()
                        ->first();
                }
            }

            /*
            |--------------------------------------------------------------------------
            | VERIFY RELATED TASK
            |--------------------------------------------------------------------------
            */

            if ($assignment) {
                $task = \App\Models\ProductionTask::whereKey(
                    $assignment->production_task_id
                )
                    ->lockForUpdate()
                    ->firstOrFail();

                $expectedStatus = $originalEntry
                    ? 'Rejected'
                    : 'Open';

                if ($task->status !== $expectedStatus) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'task_assignment_id' => 'This task is no longer available for submission.',
                    ]);
                }

                if (
                    (int) $validated['crop_id'] !== (int) $task->crop_id
                ) {
                    abort(403, 'Selected crop does not match the assigned task.');
                }

                if ($validated['entry_type'] !== $task->task_type) {
                    abort(403, 'Entry type does not match the assigned task.');
                }

                $validated['task_assignment_id'] = $assignment->id;
            }

            /*
            |--------------------------------------------------------------------------
            | SAVE PRODUCTION ENTRY
            |--------------------------------------------------------------------------
            */

            $entry = new ProductionEntry();

            $entry->corrects_entry_id =
                $validated['corrects_entry_id'] ?? null;

            $entry->task_assignment_id =
                $validated['task_assignment_id'] ?? null;

            $entry->crop_id = $validated['crop_id'];
            $entry->entry_type = $validated['entry_type'];
            $entry->quantity = $validated['quantity'];
            $entry->unit = $validated['unit'];

            $entry->cause = $validated['entry_type'] === 'Mortality'
                ? ($validated['cause'] ?? null)
                : null;

            $entry->encoded_by = $user->id;
            $entry->approved_by = null;
            $entry->status = 'Pending';
            $entry->entry_date = $validated['entry_date'];
            $entry->remarks = $validated['remarks'] ?? null;

            $entry->save();

            /*
            |--------------------------------------------------------------------------
            | UPDATE RELATED TASK
            |--------------------------------------------------------------------------
            */

            if ($assignment) {
                TaskAssignment::where(
                    'production_task_id',
                    $assignment->production_task_id
                )
                    ->whereIn('status', ['Pending', 'In Progress'])
                    ->update([
                        'status' => 'Done',
                        'completed_at' => now(),
                    ]);

                $task->update([
                    'status' => 'For Validation',
                ]);
            }

            return redirect('/staff/production-entries')
                ->with(
                    'success',
                    'Production entry submitted successfully. Waiting for Crop Department Head validation.'
                );
        },
        3
    );
}

    public function harvestRecords()
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        $records = ProductionEntry::with('crop')
            ->where('encoded_by', $user->id)
            ->where('entry_type', 'Harvest')
            ->latest()
            ->get()
            ->map(function ($entry) {
                return [
                    'id' => $entry->id,
                    'crop' => $entry->crop?->name ?? 'No Crop',
                    'quantity' => $entry->quantity,
                    'unit' => $entry->unit,
                    'status' => $entry->status,
                    'entry_date' => $entry->entry_date,
                    'remarks' => $entry->remarks,
                ];
            });
return Inertia::render('Dashboard/StaffHarvestRecords', [
            'staff' => $this->staffData($user),
            'records' => $records,
        ]);
    }

    public function mortalityReports()
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        $records = ProductionEntry::with('crop')
            ->where('encoded_by', $user->id)
            ->where('entry_type', 'Mortality')
            ->latest()
            ->get()
            ->map(function ($entry) {
                return [
                    'id' => $entry->id,
                    'crop' => $entry->crop?->name ?? 'No Crop',
                    'quantity' => $entry->quantity,
                    'unit' => $entry->unit,
                    'cause' => $entry->cause,
                    'status' => $entry->status,
                    'entry_date' => $entry->entry_date,
                    'remarks' => $entry->remarks,
                ];
            });

        return Inertia::render('Dashboard/StaffMortalityReports', [
            'staff' => $this->staffData($user),
            'records' => $records,
        ]);
    }

    private function staffData($user)
    {
        return [
            'name' => $user->name,
            'email' => $user->email,
            'role' => 'Department Staff',
            'initials' => collect(explode(' ', $user->name))
                ->map(fn ($part) => strtoupper(substr($part, 0, 1)))
                ->take(2)
                ->implode(''),
        ];
    }
}