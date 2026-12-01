<?php

namespace App\Http\Controllers;

use App\Models\ProductionEntry;
use App\Models\TaskAssignment;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class StaffDashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        /*
        |--------------------------------------------------------------------------
        | STAFF ASSIGNMENTS
        |--------------------------------------------------------------------------
        */

        $assignments = TaskAssignment::with('task.crop')
            ->where('user_id', $user->id)
            ->whereHas('task')
            ->latest('id')
            ->get();


        /*
        |--------------------------------------------------------------------------
        | TASK COUNTS
        |--------------------------------------------------------------------------
        */

        $assigned = $assignments->count();

        $toEncode = $assignments
            ->where('assignment_role', 'Encoder')
            ->where('status', 'Pending')
            ->count();

        $inProgress = $assignments
            ->where('status', 'In Progress')
            ->count();

        $rejected = $assignments
            ->where('status', 'Rejected')
            ->count();

        $completedToday = $assignments
            ->where('status', 'Done')
            ->filter(function ($assignment) {
                if (!$assignment->completed_at) {
                    return false;
                }

                return Carbon::parse(
                    $assignment->completed_at
                )->isToday();
            })
            ->count();


        /*
        |--------------------------------------------------------------------------
        | RECENT ASSIGNED TASKS
        |--------------------------------------------------------------------------
        */

        $tasks = $assignments
            ->take(10)
            ->map(function ($assignment) {
                $task = $assignment->task;
                $crop = $task?->crop;

                $rejectedEntryId = ProductionEntry::query()
                    ->where(
                        'task_assignment_id',
                        $assignment->id
                    )
                    ->where(
                        'status',
                        'Rejected'
                    )
                    ->latest('id')
                    ->value('id');

                return [
                    'id' =>
                        $assignment->id,

                    'title' =>
                        $task?->title
                        ?? 'Untitled Task',

                    'crop' =>
                        $crop?->name
                        ?? 'No Crop',

                    'category' =>
                        $crop?->category
                        ?? 'Default',

                    'description' =>
                        $task?->description
                        ?? 'No description available.',

                    'assignment_role' =>
                        $assignment->assignment_role,

                    'status' =>
                        $assignment->status
                        ?? 'Pending',

                    'due' =>
                        $task?->due_date
                            ? Carbon::parse(
                                $task->due_date
                            )->format('M d, Y')
                            : 'No due date',

                    'task_type' =>
                        $task?->task_type
                        ?? 'Task',

                    'rejected_entry_id' =>
                        $rejectedEntryId,
                ];
            })
            ->values();


        /*
        |--------------------------------------------------------------------------
        | STAFF SUBMISSION SUMMARY
        |--------------------------------------------------------------------------
        |
        | Based on the staff member's actual production entries.
        |
        | This is more accurate than counting completed assignments because
        | one submission represents the actual record encoded by the staff.
        |--------------------------------------------------------------------------
        */

        $staffEntries = ProductionEntry::query()
            ->where(
                'encoded_by',
                $user->id
            )
            ->get([
                'id',
                'entry_type',
                'status',
            ]);

        $workSummary = [
            'plantingSubmitted' =>
                $staffEntries
                    ->where(
                        'entry_type',
                        'Planting'
                    )
                    ->count(),

            'harvestSubmitted' =>
                $staffEntries
                    ->where(
                        'entry_type',
                        'Harvest'
                    )
                    ->count(),

            'mortalitySubmitted' =>
                $staffEntries
                    ->where(
                        'entry_type',
                        'Mortality'
                    )
                    ->count(),

            'pendingValidation' =>
                $staffEntries
                    ->where(
                        'status',
                        'Pending'
                    )
                    ->count(),

            'validated' =>
                $staffEntries
                    ->where(
                        'status',
                        'Validated'
                    )
                    ->count(),

            'rejected' =>
                $staffEntries
                    ->where(
                        'status',
                        'Rejected'
                    )
                    ->count(),
        ];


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
            'Dashboard/Staff',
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

                'taskCounts' => [
                    'assigned' =>
                        $assigned,

                    'toEncode' =>
                        $toEncode,

                    'inProgress' =>
                        $inProgress,

                    'completedToday' =>
                        $completedToday,

                    'rejected' =>
                        $rejected,
                ],

                'tasks' =>
                    $tasks,

                'workSummary' =>
                    $workSummary,
            ]
        );
    }
}