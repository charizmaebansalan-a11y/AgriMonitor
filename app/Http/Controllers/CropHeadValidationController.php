<?php

namespace App\Http\Controllers;

use App\Models\InventoryMovement;
use App\Models\ProductionEntry;
use App\Models\TaskAssignment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CropHeadValidationController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        $entries = ProductionEntry::with([
            'crop',
            'encoder',
            'correctedFrom.crop',
        ])
            ->where('status', 'Pending')
            ->latest()
            ->get()
            ->map(function ($entry) {
                return [
                    'id' =>
                        $entry->id,

                    'corrects_entry_id' =>
                        $entry->corrects_entry_id,

                    'crop' =>
                        $entry->crop?->name
                        ?? 'No Crop',

                    'category' =>
                        $entry->crop?->category
                        ?? 'No Category',

                    'entry_type' =>
                        $entry->entry_type,

                    'quantity' =>
                        $entry->quantity,

                    'unit' =>
                        $entry->unit,

                    'cause' =>
                        $entry->cause,

                    'entry_date' =>
                        $entry->entry_date,

                    'remarks' =>
                        $entry->remarks,

                    'submitted_by' =>
                        $entry->encoder?->name
                        ?? 'Unknown Staff',

                    'status' =>
                        $entry->status,

                    'original_entry' =>
                        $entry->correctedFrom
                            ? [
                                'id' =>
                                    $entry->correctedFrom->id,

                                'crop' =>
                                    $entry->correctedFrom
                                        ->crop?->name
                                    ?? 'No Crop',

                                'category' =>
                                    $entry->correctedFrom
                                        ->crop?->category
                                    ?? 'No Category',

                                'entry_type' =>
                                    $entry->correctedFrom
                                        ->entry_type,

                                'quantity' =>
                                    $entry->correctedFrom
                                        ->quantity,

                                'unit' =>
                                    $entry->correctedFrom
                                        ->unit,

                                'cause' =>
                                    $entry->correctedFrom
                                        ->cause,

                                'entry_date' =>
                                    $entry->correctedFrom
                                        ->entry_date,

                                'remarks' =>
                                    $entry->correctedFrom
                                        ->remarks,

                                'rejection_reason' =>
                                    $entry->correctedFrom
                                        ->rejection_reason,

                                'reviewed_at' =>
                                    $entry->correctedFrom
                                        ->reviewed_at,
                            ]
                            : null,
                ];
            });

        return Inertia::render(
            'Dashboard/CropHeadValidation',
            [
                'cropHead' => [
                    'name' =>
                        $user->name,

                    'email' =>
                        $user->email,

                    'role' =>
                        'Crop Department Head',
                ],

                'entries' =>
                    $entries,
            ]
        );
    }


    /*
    |--------------------------------------------------------------------------
    | APPROVE / VALIDATE ENTRY
    |--------------------------------------------------------------------------
    */

    public function validateEntry(
        ProductionEntry $entry
    ) {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        if ($entry->status !== 'Pending') {
            return back()->with(
                'error',
                'Only pending records can be approved.'
            );
        }


        /*
        |--------------------------------------------------------------------------
        | UPDATE ENTRY STATUS
        |--------------------------------------------------------------------------
        */

        $entry->update([
            'status' =>
                'Validated',

            'approved_by' =>
                $user->id,

            'reviewed_at' =>
                now(),

            'rejection_reason' =>
                null,
        ]);


        /*
        |--------------------------------------------------------------------------
        | INVENTORY MOVEMENT
        |--------------------------------------------------------------------------
        |
        | Planting:
        | - Does NOT create inventory stock.
        |
        | Harvest:
        | - Creates Inventory IN because harvested output becomes available
        |   inventory.
        |
        | Mortality:
        | - Does NOT automatically create Inventory OUT because mortality is
        |   a field production incident, not a withdrawal of harvested stock.
        |
        | Inventory OUT and RETURN are recorded separately through the
        | Inventory Movement module.
        |
        */

        if (
            $entry->entry_type ===
            'Harvest'
        ) {
            InventoryMovement::updateOrCreate(
                [
                    'production_entry_id' =>
                        $entry->id,
                ],
                [
                    'crop_id' =>
                        $entry->crop_id,

                    'movement_type' =>
                        'IN',

                    'quantity' =>
                        $entry->quantity,

                    'unit' =>
                        $entry->unit,

                    'recorded_by' =>
                        $user->id,

                    'movement_date' =>
                        $entry->entry_date,

                    'remarks' =>
                        'Harvest entry validated by Crop Department Head.',
                ]
            );
        }


        /*
        |--------------------------------------------------------------------------
        | COMPLETE RELATED TASK ASSIGNMENT
        |--------------------------------------------------------------------------
        */

        if (
            $entry->taskAssignment
        ) {
            $entry
                ->taskAssignment
                ->update([
                    'status' =>
                        'Done',

                    'completed_at' =>
                        now(),
                ]);


            $entry
                ->taskAssignment
                ->task
                ?->update([
                    'status' =>
                        'Completed',
                ]);
        }


        return back()->with(
            'success',
            'Entry approved successfully.'
        );
    }


    /*
    |--------------------------------------------------------------------------
    | REJECT ENTRY
    |--------------------------------------------------------------------------
    |
    | Existing correction workflow is preserved.
    |
    | A rejected entry keeps the rejection reason and can later be corrected
    | by the staff member through the existing corrects_entry_id workflow.
    |
    */

    public function rejectEntry(
        Request $request,
        ProductionEntry $entry
    ) {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }


        if ($entry->status !== 'Pending') {
            return back()->with(
                'error',
                'Only pending records can be rejected.'
            );
        }


        $validated =
            $request->validate([
                'rejection_reason' =>
                    'required|string|max:1000',
            ]);


        /*
        |--------------------------------------------------------------------------
        | MARK ENTRY AS REJECTED
        |--------------------------------------------------------------------------
        */

        $entry->update([
            'status' =>
                'Rejected',

            'approved_by' =>
                $user->id,

            'reviewed_at' =>
                now(),

            'rejection_reason' =>
                $validated[
                    'rejection_reason'
                ],
        ]);


        /*
        |--------------------------------------------------------------------------
        | RETURN RELATED TASK FOR CORRECTION
        |--------------------------------------------------------------------------
        |
        | Existing status flow is preserved:
        |
        | Production Entry:
        | Pending -> Rejected
        |
        | Task Assignment:
        | -> Rejected
        |
        | Production Task:
        | -> Rejected
        |
        | Staff may then submit a corrected entry linked using corrects_entry_id.
        |
        */

        if (
            $entry->task_assignment_id
        ) {
            TaskAssignment::where(
                'id',
                $entry->task_assignment_id
            )
                ->update([
                    'status' =>
                        'Rejected',

                    'completed_at' =>
                        null,
                ]);


            $entry
                ->taskAssignment
                ?->task
                ?->update([
                    'status' =>
                        'Rejected',
                ]);
        }


        return back()->with(
            'success',
            'Entry rejected successfully. Correction remarks have been saved.'
        );
    }
}