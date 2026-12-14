<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\TaskAssignment;
use Illuminate\Support\Facades\Auth;

class StaffTaskController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        $assignments = TaskAssignment::with('task.crop')
    ->where('user_id', $user->id)
    ->whereHas('task')
    ->orderByDesc('id')
    ->get()
            ->map(function ($assignment) {
                $task = $assignment->task;
                $crop = $task?->crop;

                return [
                    'id' => $assignment->id,
                    'task_id' => $task?->id,
                    'title' => $task?->title ?? 'Untitled Task',
                    'description' => $task?->description ?? 'No description available.',
                    'task_type' => $task?->task_type ?? 'Task',
                    'assignment_role' => $assignment->assignment_role,
                    'status' => $assignment->status ?? 'Pending',
                    'crop' => $crop?->name ?? 'No Crop',
                    'category' => $crop?->category ?? 'Default',
                    'due_date' => $task?->due_date
                        ? date('M d, Y', strtotime($task->due_date))
                        : 'No due date',
                    'remarks' => $assignment->remarks,
                    'rejected_entry_id' => $assignment->task
    ? \App\Models\ProductionEntry::where('task_assignment_id', $assignment->id)
        ->where('status', 'Rejected')
        ->latest()
        ->value('id')
    : null,
                ];
            });

        return Inertia::render('Dashboard/StaffTasks', [
            'staff' => [
                'name' => $user->name,
                'email' => $user->email,
                'role' => 'Department Staff',
                'initials' => collect(explode(' ', $user->name))
                    ->map(fn ($part) => strtoupper(substr($part, 0, 1)))
                    ->take(2)
                    ->implode(''),
            ],
            'tasks' => $assignments,
        ]);
    }

        public function start(TaskAssignment $assignment)
    {
        $user = Auth::user();

        if (!$user || (int) $assignment->user_id !== (int) $user->id) {
            abort(403);
        }

        abort_unless(
            $assignment->task?->status === 'Open',
            403,
            'This task is no longer available.'
        );

        if ($assignment->status === 'Pending') {
            $assignment->update([
                'status' => 'In Progress',
            ]);
        }

        return redirect('/staff/tasks');
    }

    public function complete(TaskAssignment $assignment)
    {
        $user = Auth::user();

        if (!$user || (int) $assignment->user_id !== (int) $user->id) {
            abort(403);
        }

        abort_unless(
            $assignment->assignment_role === 'Team Member'
            && $assignment->status === 'In Progress'
            && $assignment->task?->status === 'Open',
            403,
            'This task cannot be completed.'
        );

        $assignment->update([
            'status' => 'Done',
            'completed_at' => now(),
        ]);

        return redirect('/staff/tasks');
    }
}