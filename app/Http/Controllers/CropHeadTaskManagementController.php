<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use App\Models\ProductionEntry;
use App\Models\ProductionTask;
use App\Models\TaskAssignment;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CropHeadTaskManagementController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }


        $crops = Crop::query()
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
            ]);


        $categories =
            Crop::query()
                ->where(
                    'is_active',
                    1
                )
                ->select(
                    'category'
                )
                ->distinct()
                ->orderBy(
                    'category'
                )
                ->pluck(
                    'category'
                )
                ->filter()
                ->values();


        $staff =
            User::query()
                ->where(
                    'role_id',
                    4
                )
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
                    'email',
                ]);


        $tasks =
            ProductionTask::with([
                'crop',
                'assignments.user',
            ])
                ->latest()
                ->get()
                ->map(function ($task) {

                    $encoder =
                        $task
                            ->assignments
                            ->firstWhere(
                                'assignment_role',
                                'Encoder'
                            );


                    $teamAssignments =
                        $task
                            ->assignments
                            ->where(
                                'assignment_role',
                                'Team Member'
                            );


                    $teamMembers =
                        $teamAssignments
                            ->map(
                                fn ($assignment) =>
                                    $assignment
                                        ->user?->name
                            )
                            ->filter()
                            ->values();


                    $teamMemberIds =
                        $teamAssignments
                            ->pluck(
                                'user_id'
                            )
                            ->map(
                                fn ($id) =>
                                    (string) $id
                            )
                            ->values();


                    return [
                        'id' =>
                            $task->id,

                        'crop_id' =>
                            $task->crop_id,

                        'crop' =>
                            $task->crop?->name
                            ?? 'No Crop',

                        'category' =>
                            $task->crop?->category
                            ?? 'No Category',

                        'task_type' =>
                            $task->task_type,

                        'title' =>
                            $task->title,

                        'description' =>
                            $task->description,

                        'due_date' =>
                            $task->due_date,

                        'status' =>
                            $task->status,

                        'encoder_id' =>
                            $encoder
                                ? (string)
                                    $encoder->user_id
                                : '',

                        'encoder' =>
                            $encoder?->user?->name
                            ?? 'No Encoder',

                        'team_member_ids' =>
                            $teamMemberIds,

                        'team_members' =>
                            $teamMembers,
                    ];
                });


        return Inertia::render(
            'Dashboard/CropHeadTaskManagement',
            [
                'cropHead' => [
                    'name' =>
                        $user->name,

                    'email' =>
                        $user->email,

                    'role' =>
                        'Crop Department Head',
                ],

                'categories' =>
                    $categories,

                'crops' =>
                    $crops,

                'staff' =>
                    $staff,

                'tasks' =>
                    $tasks,
            ]
        );
    }


    /*
    |--------------------------------------------------------------------------
    | CREATE TASK
    |--------------------------------------------------------------------------
    */

    public function store(
        Request $request
    ) {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }


        $validated =
            $this->validateTask(
                $request
            );


        DB::transaction(
            function () use (
                $validated,
                $user
            ) {
                $crop =
                    Crop::findOrFail(
                        $validated[
                            'crop_id'
                        ]
                    );


                [$title, $description] =
                    $this->taskText(
                        $crop,
                        $validated[
                            'task_type'
                        ]
                    );


                $task =
                    ProductionTask::create([
                        'crop_id' =>
                            $validated[
                                'crop_id'
                            ],

                        'title' =>
                            $title,

                        'description' =>
                            $description,

                        'task_type' =>
                            $validated[
                                'task_type'
                            ],

                        'status' =>
                            'Open',

                        'due_date' =>
                            $validated[
                                'due_date'
                            ],

                        'created_by' =>
                            $user->id,
                    ]);


                $this->syncAssignments(
                    $task,
                    $validated
                );
            }
        );


        return back()->with(
            'success',
            'Production task created successfully.'
        );
    }


    /*
    |--------------------------------------------------------------------------
    | UPDATE TASK
    |--------------------------------------------------------------------------
    */

    public function update(
        Request $request,
        ProductionTask $task
    ) {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }


        if (
            $task->status !==
            'Open'
        ) {
            return back()->with(
                'error',
                'Only open tasks can be edited.'
            );
        }


        $hasSubmittedRecord =
            ProductionEntry::query()
                ->whereHas(
                    'taskAssignment',
                    function ($query) use (
                        $task
                    ) {
                        $query->where(
                            'production_task_id',
                            $task->id
                        );
                    }
                )
                ->exists();


        if ($hasSubmittedRecord) {
            return back()->with(
                'error',
                'This task can no longer be edited because a production record has already been submitted.'
            );
        }


        $validated =
            $this->validateTask(
                $request
            );


        DB::transaction(
            function () use (
                $task,
                $validated
            ) {
                $crop =
                    Crop::findOrFail(
                        $validated[
                            'crop_id'
                        ]
                    );


                [$title, $description] =
                    $this->taskText(
                        $crop,
                        $validated[
                            'task_type'
                        ]
                    );


                $task->update([
                    'crop_id' =>
                        $validated[
                            'crop_id'
                        ],

                    'title' =>
                        $title,

                    'description' =>
                        $description,

                    'task_type' =>
                        $validated[
                            'task_type'
                        ],

                    'due_date' =>
                        $validated[
                            'due_date'
                        ],
                ]);


                TaskAssignment::query()
                    ->where(
                        'production_task_id',
                        $task->id
                    )
                    ->delete();


                $this->syncAssignments(
                    $task,
                    $validated
                );
            }
        );


        return back()->with(
            'success',
            'Task updated successfully.'
        );
    }


    /*
    |--------------------------------------------------------------------------
    | DELETE TASK
    |--------------------------------------------------------------------------
    */

    public function destroy(
        ProductionTask $task
    ) {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }


        if (
            $task->status !==
            'Open'
        ) {
            return back()->with(
                'error',
                'Only open tasks can be deleted.'
            );
        }


        $hasSubmittedRecord =
            ProductionEntry::query()
                ->whereHas(
                    'taskAssignment',
                    function ($query) use (
                        $task
                    ) {
                        $query->where(
                            'production_task_id',
                            $task->id
                        );
                    }
                )
                ->exists();


        if ($hasSubmittedRecord) {
            return back()->with(
                'error',
                'This task cannot be deleted because a production record has already been submitted.'
            );
        }


        DB::transaction(
            function () use (
                $task
            ) {
                TaskAssignment::query()
                    ->where(
                        'production_task_id',
                        $task->id
                    )
                    ->delete();


                $task->delete();
            }
        );


        return back()->with(
            'success',
            'Task deleted successfully.'
        );
    }


    /*
    |--------------------------------------------------------------------------
    | CANCEL TASK
    |--------------------------------------------------------------------------
    |
    | Existing functionality preserved.
    |--------------------------------------------------------------------------
    */

    public function cancel(
        ProductionTask $task
    ) {
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }


        if (
            $task->status !==
            'Open'
        ) {
            return back()->with(
                'error',
                'Only open tasks can be cancelled.'
            );
        }


        DB::transaction(
            function () use (
                $task
            ) {
                $task->update([
                    'status' =>
                        'Cancelled',
                ]);


                TaskAssignment::query()
                    ->where(
                        'production_task_id',
                        $task->id
                    )
                    ->where(
                        'status',
                        'Pending'
                    )
                    ->update([
                        'status' =>
                            'Cancelled',
                    ]);
            }
        );


        return back()->with(
            'success',
            'Task cancelled successfully.'
        );
    }


    /*
    |--------------------------------------------------------------------------
    | VALIDATION
    |--------------------------------------------------------------------------
    */

    private function validateTask(
        Request $request
    ): array {
        return $request->validate([
            'crop_id' => [
                'required',
                'exists:crops,id',
            ],

            'task_type' => [
                'required',
                Rule::in([
                    'Planting',
                    'Harvest',
                    'Mortality',
                ]),
            ],

            'due_date' => [
                'required',
                'date',
            ],

            'encoder_id' => [
                'required',

                Rule::exists(
                    'users',
                    'id'
                )
                    ->where(
                        'role_id',
                        4
                    )
                    ->where(
                        'is_active',
                        1
                    ),
            ],

            'team_members' => [
                'nullable',
                'array',
            ],

            'team_members.*' => [
                Rule::exists(
                    'users',
                    'id'
                )
                    ->where(
                        'role_id',
                        4
                    )
                    ->where(
                        'is_active',
                        1
                    ),
            ],
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | TASK TITLE / DESCRIPTION
    |--------------------------------------------------------------------------
    */

    private function taskText(
        Crop $crop,
        string $taskType
    ): array {
        $title =
            match ($taskType) {
                'Planting' =>
                    'Submit '
                    . $crop->name
                    . ' Planting Entry',

                'Harvest' =>
                    'Record '
                    . $crop->name
                    . ' Harvest',

                'Mortality' =>
                    'Record '
                    . $crop->name
                    . ' Mortality',

                default =>
                    'Production Task',
            };


        $description =
            match ($taskType) {
                'Planting' =>
                    'Encode planting activity quantity for validation.',

                'Harvest' =>
                    'Encode harvested quantity for validation.',

                'Mortality' =>
                    'Encode crop mortality count and remarks.',

                default =>
                    'Encode task record for validation.',
            };


        return [
            $title,
            $description,
        ];
    }


    /*
    |--------------------------------------------------------------------------
    | TASK ASSIGNMENTS
    |--------------------------------------------------------------------------
    */

    private function syncAssignments(
        ProductionTask $task,
        array $validated
    ): void {
        TaskAssignment::create([
            'production_task_id' =>
                $task->id,

            'user_id' =>
                $validated[
                    'encoder_id'
                ],

            'assignment_role' =>
                'Encoder',

            'status' =>
                'Pending',
        ]);


        $teamMembers =
            collect(
                $validated[
                    'team_members'
                ] ?? []
            )
                ->filter(
                    fn ($staffId) =>
                        (int) $staffId !==
                        (int)
                        $validated[
                            'encoder_id'
                        ]
                )
                ->unique();


        foreach (
            $teamMembers
            as $staffId
        ) {
            TaskAssignment::create([
                'production_task_id' =>
                    $task->id,

                'user_id' =>
                    $staffId,

                'assignment_role' =>
                    'Team Member',

                'status' =>
                    'Pending',
            ]);
        }
    }
}