<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class WebAuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ], [
            'email.required' => 'Please enter your email address.',
            'email.email' => 'Please enter a valid email address.',
            'password.required' => 'Please enter your password.',
        ]);

        $user = User::with('role')->where('email', $request->email)->first();

       if (!$user) {
    return redirect('/login')->with('login_error', 'No account was found using this email address.');
}

if (!Hash::check($request->password, $user->password)) {
    return redirect('/login')->with('login_error', 'The password you entered is incorrect.');
}

        Auth::login($user);
        $request->session()->regenerate();

        $roleName = strtolower(trim($user->role->name ?? ''));

        if ($roleName === 'director') {
            return redirect('/director/dashboard');
        }

        if ($roleName === 'crop department head') {
            return redirect('/crop-head/dashboard');
        }

        if ($roleName === 'business office head') {
            return redirect('/business-head/dashboard');
        }

        if ($roleName === 'staff') {
            return redirect('/staff/dashboard');
        }

        Auth::logout();

        return back()->withErrors([
            'role' => 'Your account does not have a valid system role assigned.',
        ])->onlyInput('email');
    }

    public function logout(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }
}