<?php

namespace App\Http\Controllers;

use App\Models\ProductionEntry;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class StaffSubmissionController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }


        /*
        |--------------------------------------------------------------------------
        | STAFF SUBMISSION HISTORY
        |--------------------------------------------------------------------------
        */

        $entries = ProductionEntry::with([
            'crop',
            'approver',
        ])
            ->where(
                'encoded_by',
                $user->id
            )
            ->latest('created_at')
            ->latest('id')
            ->get()
            ->map(function ($entry) {

                $correctionSubmitted =
                    ProductionEntry::query()
                        ->where(
                            'corrects_entry_id',
                            $entry->id
                        )
                        ->exists();


                return [
                    'id' =>
                        $entry->id,


                    'crop' =>
                        $entry->crop?->name
                        ?? 'No Crop',


                    'category' =>
                        $entry->crop?->category
                        ?? 'Uncategorized',


                    'entry_type' =>
                        $entry->entry_type,


                    'quantity' =>
                        (float)
                        $entry->quantity,


                    'unit' =>
                        $entry->unit,


                    'cause' =>
                        $entry->cause,


                    /*
                    |--------------------------------------------------------------------------
                    | ACTIVITY DATE
                    |--------------------------------------------------------------------------
                    |
                    | Date when the planting, harvest, or mortality activity
                    | actually occurred.
                    |
                    */

                    'entry_date' =>
                        $entry->entry_date,


                    'remarks' =>
                        $entry->remarks,


                    'status' =>
                        $entry->status,


                    'rejection_reason' =>
                        $entry->rejection_reason,


                    'correction_submitted' =>
                        $correctionSubmitted,


                    'corrects_entry_id' =>
                        $entry->corrects_entry_id,


                    /*
                    |--------------------------------------------------------------------------
                    | SUBMISSION TIMESTAMP
                    |--------------------------------------------------------------------------
                    |
                    | created_at is normally Carbon-cast by Laravel.
                    |--------------------------------------------------------------------------
                    */

                    'submitted_at' =>
                        $entry->created_at
                            ? Carbon::parse(
                                $entry->created_at
                            )->format(
                                'M d, Y h:i A'
                            )
                            : null,


                    /*
                    |--------------------------------------------------------------------------
                    | REVIEW TIMESTAMP
                    |--------------------------------------------------------------------------
                    |
                    | reviewed_at is a custom database column and may be returned
                    | as a plain string, so explicitly parse it with Carbon.
                    |--------------------------------------------------------------------------
                    */

                    'reviewed_at' =>
                        $entry->reviewed_at
                            ? Carbon::parse(
                                $entry->reviewed_at
                            )->format(
                                'M d, Y h:i A'
                            )
                            : null,


                    'reviewed_by' =>
                        $entry->approver?->name,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | STAFF INITIALS
        |--------------------------------------------------------------------------
        */

        $initials = collect(
            explode(
                ' ',
                $user->name
            )
        )
            ->filter()
            ->map(
                fn ($part) =>
                    strtoupper(
                        substr(
                            $part,
                            0,
                            1
                        )
                    )
            )
            ->take(2)
            ->implode('');


        /*
        |--------------------------------------------------------------------------
        | RESPONSE
        |--------------------------------------------------------------------------
        */

        return Inertia::render(
            'Dashboard/StaffSubmissions',
            [
                'staff' => [
                    'name' =>
                        $user->name,

                    'email' =>
                        $user->email,

                    'role' =>
                        'Department Staff',

                    'initials' =>
                        $initials,
                ],


                'entries' =>
                    $entries,
            ]
        );
    }
}