<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    public function handle(
        Request $request,
        Closure $next,
        string ...$roles
    ): Response {
        $user = $request->user();

        if (!$user) {
            return redirect()->route('login');
        }

        if (!$user->is_active) {
            Auth::logout();

            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')
                ->with(
                    'login_error',
                    'Your account has been deactivated. Please contact the administrator.'
                );
        }

        $roleName = strtolower(
            trim($user->role?->name ?? '')
        );

        $allowedRoles = array_map(
            fn ($role) => strtolower(trim($role)),
            $roles
        );

        if (
            !empty($allowedRoles) &&
            !in_array($roleName, $allowedRoles, true)
        ) {
            abort(403, 'Unauthorized access.');
        }

        return $next($request);
    }
}