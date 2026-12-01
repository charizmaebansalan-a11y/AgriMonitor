<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\TaskAssignment;
use Illuminate\Support\Facades\Auth;

class StaffTaskController extends Controller
{
    // GET: Today's tasks
    public function todayTasks()
    {
        $user = Auth::user();

        $tasks = TaskAssignment::with(['task.crop', 'task.cycle'])
            ->where('user_id', $user->id)
            ->whereDate('created_at', now()->toDateString())
            ->get();

        return response()->json([
            'status' => true,
            'data' => $tasks
        ]);
    }

    // GET: All assigned tasks
    public function myTasks()
    {
        $user = Auth::user();

        $tasks = TaskAssignment::with(['task.crop', 'task.cycle'])
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => true,
            'data' => $tasks
        ]);
    }

    // POST: Mark task as completed
    public function completeTask($id)
    {
        $task = TaskAssignment::where('id', $id)
            ->where('user_id', Auth::id())
            ->firstOrFail();

        $task->status = 'completed';
        $task->completed_at = now();
        $task->save();

        return response()->json([
            'status' => true,
            'message' => 'Task completed successfully'
        ]);
    }
}
