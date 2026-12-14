<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class DirectorUserManagementController extends Controller
{
    public function index(Request $request)
    {
        $director = Auth::user();

        if (!$director) {
            return redirect('/login');
        }

        $search = trim(
            (string) $request->input('search', '')
        );

        $roleId = $request->input('role_id');
        $status = $request->input('status');

        $usersQuery = User::query()
    ->leftJoin(
        'roles',
        'users.role_id',
        '=',
        'roles.id'
    )
    ->where(
        'users.role_id',
        '!=',
        1
    );

        if ($search !== '') {
            $usersQuery->where(
                function ($query) use ($search) {
                    $query
                        ->where(
                            'users.name',
                            'like',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'users.email',
                            'like',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'roles.name',
                            'like',
                            "%{$search}%"
                        );
                }
            );
        }

        if ($roleId) {
            $usersQuery->where(
                'users.role_id',
                $roleId
            );
        }

        if ($status === 'active') {
            $usersQuery->where(
                'users.is_active',
                1
            );
        }

        if ($status === 'inactive') {
            $usersQuery->where(
                'users.is_active',
                0
            );
        }

        $users = $usersQuery
            ->select(
                'users.id',
                'users.role_id',
                'users.name',
                'users.email',
                'users.is_active',
                'users.created_at',
                'users.updated_at',
                'roles.name as role_name',
                'roles.description as role_description'
            )
            ->orderBy('roles.id')
            ->orderBy('users.name')
            ->get()
            ->map(function ($user) use ($director) {
                return [
                    'id' => $user->id,

                    'role_id' =>
                        $user->role_id,

                    'name' =>
                        $user->name,

                    'email' =>
                        $user->email,

                    'role_name' =>
                        $user->role_name
                        ?? 'No Assigned Role',

                    'role_description' =>
                        $user->role_description,

                    'is_active' =>
                        (bool) $user->is_active,

                    'is_current_user' =>
                        $user->id === $director->id,

                    'created_at' =>
                        optional($user->created_at)
                            ->format('Y-m-d H:i:s'),

                    'updated_at' =>
                        optional($user->updated_at)
                            ->format('Y-m-d H:i:s'),
                ];
            });

        $roles = DB::table('roles')
    ->where('id', '!=', 1)
    ->select(
        'id',
        'name',
        'description'
    )
    ->orderBy('id')
    ->get();

        $totalUsers = User::query()
    ->where('role_id', '!=', 1)
    ->count();

$activeUsers = User::query()
    ->where('role_id', '!=', 1)
    ->where('is_active', 1)
    ->count();

$inactiveUsers = User::query()
    ->where('role_id', '!=', 1)
    ->where('is_active', 0)
    ->count();

        $staffUsers = User::query()
            ->where('role_id', 4)
            ->count();

        return Inertia::render(
            'Dashboard/DirectorUserManagement',
            [
                'director' => [
                    'id' => $director->id,
                    'name' => $director->name,
                    'email' => $director->email,
                    'role' => 'Director',
                ],

                'users' => $users,
                'roles' => $roles,

                'userStats' => [
                    'totalUsers' =>
                        $totalUsers,

                    'activeUsers' =>
                        $activeUsers,

                    'inactiveUsers' =>
                        $inactiveUsers,

                    'staffUsers' =>
                        $staffUsers,
                ],

                'filters' => [
                    'search' => $search,
                    'role_id' => $roleId,
                    'status' => $status,
                ],
            ]
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],

            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email'),
            ],

            'role_id' => [
    'required',
    'integer',
    'exists:roles,id',
    Rule::notIn([1]),
],

            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
            ],

            'is_active' => [
                'required',
                'boolean',
            ],
        ]);

        User::create([
            'name' =>
                $validated['name'],

            'email' =>
                $validated['email'],

            'role_id' =>
                $validated['role_id'],

            'password' =>
                Hash::make(
                    $validated['password']
                ),

            'is_active' =>
                $validated['is_active'],
        ]);

        return back()->with(
            'success',
            'User account created successfully.'
        );
    }

   public function update(Request $request, User $user)
{
    abort_if(
        (int) $user->role_id === 1,
        403,
        'The Director account cannot be modified here.'
    );
    $validated = $request->validate(
        [
            'name' => [
                'required',
                'string',
                'max:255',
            ],

            'email' => [
                'required',
                'email',
                'max:255',

                Rule::unique('users', 'email')
                    ->ignore($user->id),
            ],

            'role_id' => [
    'required',
    'integer',
    'exists:roles,id',
    Rule::notIn([1]),
],

            'password' => [
                'nullable',
                'string',
                'min:8',
                'confirmed',
            ],
        ],
        [
            'name.required' =>
                'Please enter the user’s full name.',

            'email.required' =>
                'Please enter the user’s email address.',

            'email.email' =>
                'Please enter a valid email address.',

            'email.unique' =>
                'This email address is already being used by another account.',

            'role_id.required' =>
                'Please select a system role.',

            'role_id.exists' =>
                'The selected role is invalid.',

            'role_id.not_in' =>
    'The Director role cannot be assigned through User Management.',

            'password.min' =>
                'The new password must contain at least 8 characters.',

            'password.confirmed' =>
                'The new password and confirmation password do not match.',
        ]
    );

    $user->fill([
        'name' => trim($validated['name']),
        'email' => trim($validated['email']),
        'role_id' => $validated['role_id'],
    ]);

    if (!empty($validated['password'])) {
        $user->password = Hash::make(
            $validated['password']
        );
    }

    if (!$user->isDirty()) {
        return back()->with(
            'error',
            'No changes were detected for this user account.'
        );
    }

    $user->save();

    return back()->with(
        'success',
        'User account updated successfully.'
    );
}

    public function toggleStatus(User $user)
    {
        $currentDirector = Auth::user();

        if ((int) $user->role_id === 1) {
    return back()->with(
        'error',
        'The Director account cannot be managed from User Management.'
    );
}

        if (
            $currentDirector &&
            $currentDirector->id === $user->id
        ) {
            return back()->withErrors([
                'status' =>
                    'You cannot deactivate your own account.',
            ]);
        }

        $user->update([
            'is_active' =>
                !$user->is_active,
        ]);

        $message = $user->is_active
            ? 'User account activated successfully.'
            : 'User account deactivated successfully.';

        return back()->with(
            'success',
            $message
        );
    }
}