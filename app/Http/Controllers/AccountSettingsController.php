<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Validation\ValidationException;
use App\Models\Role;
use Illuminate\Support\Facades\Log;

class AccountSettingsController extends Controller
{
    public function edit()
    {
        /** @var User|null $user */
        $user = Auth::user();

        if (!$user) {
            return redirect('/login');
        }

        $user->load('role');


        return Inertia::render('Settings/AccountSettings', [
    'account' => [
        'name' => $user->name,
        'email' => $user->email,
        'role' => $user->role?->name ?? 'User',
        ],
    ]);
}

public function staffManagement()
{
    /** @var User|null $user */
    $user = Auth::user();

    if (!$user) {
        return redirect('/login');
    }

    $user->load('role');

    $this->ensureCropDepartmentHead($user);

    $staffRoleId = Role::query()
        ->where('name', 'Staff')
        ->value('id');

    if (!$staffRoleId) {
        return Inertia::render(
            'Dashboard/CropHeadStaffManagement',
            [
                'cropHead' => [
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => 'Crop Department Head',
                ],

                'staffAccounts' => [],

                'staffStats' => [
                    'total' => 0,
                    'active' => 0,
                    'inactive' => 0,
                ],
            ]
        );
    }

    $staffAccounts = User::query()
        ->where(
            'role_id',
            $staffRoleId
        )
        ->orderBy('name')
        ->get([
            'id',
            'name',
            'email',
            'is_active',
            'created_at',
        ])
        ->map(function ($staff) {
            return [
                'id' =>
                    $staff->id,

                'name' =>
                    $staff->name,

                'email' =>
                    $staff->email,

                'is_active' =>
                    (bool) $staff->is_active,

                'created_at' =>
                    $staff->created_at
                        ? $staff->created_at->format('Y-m-d')
                        : null,
            ];
        })
        ->values();

    return Inertia::render(
        'Dashboard/CropHeadStaffManagement',
        [
            'cropHead' => [
                'name' =>
                    $user->name,

                'email' =>
                    $user->email,

                'role' =>
                    'Crop Department Head',
            ],

            'staffAccounts' =>
                $staffAccounts,

            'staffStats' => [
                'total' =>
                    $staffAccounts->count(),

                'active' =>
                    $staffAccounts
                        ->where(
                            'is_active',
                            true
                        )
                        ->count(),

                'inactive' =>
                    $staffAccounts
                        ->where(
                            'is_active',
                            false
                        )
                        ->count(),
            ],
        ]
    );
}

   public function updateEmail(Request $request)
{
    /** @var User|null $user */
    $user = Auth::user();

    if (!$user) {
        return redirect('/login');
    }

    $validated = $request->validate(
        [
            'email' => [
                'required',
                'email',
                Rule::unique('users', 'email')
                    ->ignore($user->id),
            ],
        ],
        [
            'email.required' =>
                'Please enter an email address.',
                 'email.email' =>
                'Please enter a valid email address.',

            'email.unique' =>
                'This email address is already being used by another account.',
        ]
    );

    if (
        strtolower(trim($validated['email'])) ===
        strtolower(trim($user->email))
    ) {
        throw ValidationException::withMessages([
            'email' =>
                'The new email address must be different from your current email address.',
        ]);
    }

    try {
        $user->update([
             'email' => trim($validated['email']),
        ]);

        return back()->with(
            'success',
            'Your email address was updated successfully.'
        );
    } catch (\Throwable $exception) {
        Log::error(
            'Account email update failed.',
            [
                'user_id' => $user->id,
                'error' => $exception->getMessage(),
            ]
        );

        return back()->with(
            'error',
            'Your email address could not be updated. Please try again.'
        );
    }
}

   public function updatePassword(Request $request)
{
    /** @var User|null $user */
    $user = Auth::user();

    if (!$user) {
        return redirect('/login');
    }

    $validated = $request->validate(
        [
            'current_password' => [
                'required',
                'current_password',
            ],

            'password' => [
                'required',
                'string',
                'min:8',
                 'confirmed',
            ],
        ],
        [
            'current_password.required' =>
                'Please enter your current password.',

            'current_password.current_password' =>
                'The current password you entered is incorrect.',

            'password.required' =>
                'Please enter a new password.',

            'password.min' =>
                'The new password must contain at least 8 characters.',

            'password.confirmed' =>
                'The new password and confirmation password do not match.',
        ]
    );

    if (
         Hash::check(
            $validated['password'],
            $user->password
        )
    ) {
        throw ValidationException::withMessages([
            'password' =>
                'The new password must be different from your current password.',
        ]);
    }

    try {
        $user->update([
            'password' =>
                Hash::make($validated['password']),
        ]);

        return back()->with(
            'success',
            'Your password was updated successfully.'
        );
         } catch (\Throwable $exception) {
        Log::error(
            'Account password update failed.',
            [
                'user_id' => $user->id,
                'error' => $exception->getMessage(),
            ]
        );

        return back()->with(
            'error',
            'Your password could not be updated. Please try again.'
        );
    }
}

public function storeStaff(Request $request)
{
    /** @var User|null $user */
    $user = Auth::user();

    if (!$user) {
        return redirect('/login');
    }

    $this->ensureCropDepartmentHead($user);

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
                Rule::unique('users', 'email'),
            ],

            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
            ],
        ],
        [
            'name.required' =>
                'Please enter the staff member’s full name.',

            'email.required' =>
                'Please enter the staff member’s email address.',

            'email.email' =>
                'Please enter a valid email address.',

            'email.unique' =>
             'This email address is already being used by another account.',

            'password.required' =>
                'Please enter a temporary password.',

            'password.min' =>
                'The temporary password must contain at least 8 characters.',

            'password.confirmed' =>
                'The password and confirmation password do not match.',
        ]
    );

    $staffRoleId = Role::query()
        ->where('name', 'Staff')
        ->value('id');

    if (!$staffRoleId) {
        return back()->with(
            'error',
            'The Staff role could not be found. Please contact the system administrator.'
        );
    }

    try {
        User::create([
            'name' => trim($validated['name']),
            'email' => trim($validated['email']),
            'password' =>
                Hash::make($validated['password']),
            'role_id' => $staffRoleId,
            'is_active' => true,
        ]);

        return back()->with(
            'success',
            'The staff account was created successfully.'
        );
    } catch (\Throwable $exception) {
        Log::error(
                'Staff account creation failed.',
            [
                'created_by' => $user->id,
                'error' => $exception->getMessage(),
            ]
        );

        return back()->with(
            'error',
            'The staff account could not be created. Please try again.'
        );
    }
}

public function updateStaff(
    Request $request,
    User $staff
) {
    /** @var User|null $user */
    $user = Auth::user();

    if (!$user) {
        return redirect('/login');
    }

    $this->ensureCropDepartmentHead($user);
    $this->ensureStaffAccount($staff);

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
                    ->ignore($staff->id),
            ],
        ],
        [
            'name.required' =>
                'Please enter the staff member’s full name.',

            'email.required' =>
                'Please enter the staff member’s email address.',

            'email.email' =>
                'Please enter a valid email address.',

            'email.unique' =>
             'This email address is already being used by another account.',
        ]
    );

    $staff->fill([
        'name' => trim($validated['name']),
        'email' => trim($validated['email']),
    ]);

    if (!$staff->isDirty()) {
        return back()->with(
            'error',
            'No changes were detected for this staff account.'
        );
    }

    try {
        $staff->save();

        return back()->with(
             'success',
            'The staff account was updated successfully.'
        );
    } catch (\Throwable $exception) {
        Log::error(
            'Staff account update failed.',
            [
                'staff_id' => $staff->id,
                'updated_by' => $user->id,
                'error' => $exception->getMessage(),
            ]
        );

        return back()->with(
            'error',
            'The staff account could not be updated. Please try again.'
        );
    }
}

public function resetStaffPassword(
    Request $request,
    User $staff
) {
    /** @var User|null $user */
    $user = Auth::user();

    if (!$user) {
        return redirect('/login');
    }

    $this->ensureCropDepartmentHead($user);
    $this->ensureStaffAccount($staff);

    $validated = $request->validate(
        [
            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
            ],
        ],
        [
            'password.required' =>
                'Please enter a new password for the staff account.',

            'password.min' =>
                'The new password must contain at least 8 characters.',

            'password.confirmed' =>
                'The new password and confirmation password do not match.',
        ]
    );

    if (
        Hash::check(
            $validated['password'],
            $staff->password
        )
    ) {
        throw ValidationException::withMessages([
            'password' =>
                'The new password must be different from the staff member’s current password.',
        ]);
    }

    try {
        $staff->update([
            'password' =>
                Hash::make($validated['password']),
        ]);

        return back()->with(
            'success',
            'The staff password was reset successfully.'
        );
    } catch (\Throwable $exception) {
        Log::error(
            'Staff password reset failed.',
            [
                'staff_id' => $staff->id,
                'reset_by' => $user->id,
                'error' => $exception->getMessage(),
            ]
        );

        return back()->with(
            'error',
            'The staff password could not be reset. Please try again.'
        );
    }
}
   public function toggleStaffStatus(User $staff)
{
    /** @var User|null $user */
    $user = Auth::user();

    if (!$user) {
        return redirect('/login');
    }

    $this->ensureCropDepartmentHead($user);
    $this->ensureStaffAccount($staff);

    try {
        $staff->update([
            'is_active' => !$staff->is_active,
        ]);

        return back()->with(
            'success',
            $staff->is_active
                ? 'The staff account was activated successfully.'
                : 'The staff account was deactivated successfully.'
        );
    } catch (\Throwable $exception) {
        Log::error(
            'Staff status update failed.',
            [
                'staff_id' => $staff->id,
                'updated_by' => $user->id,
                'error' => $exception->getMessage(),
            ]
        );

        return back()->with(
            'error',
            'The staff account status could not be updated. Please try again.'
        );
    }
}

private function ensureCropDepartmentHead(
    User $user
): void {
    $user->loadMissing('role');

    abort_unless(
        $user->role?->name ===
            'Crop Department Head',
        403
    );
}

private function ensureStaffAccount(
    User $staff
): void {
    $staff->loadMissing('role');

    abort_unless(
        $staff->role?->name === 'Staff',
        403
    );
}
}