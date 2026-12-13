<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function index()
    {
        return Inertia::render('Catalogos/Usuarios', [
            'usuarios' => User::with('roles')->orderBy('id', 'desc')->get(),
            'roles'    => Role::orderBy('name', 'asc')->pluck('name'),
            'sucursales' => \App\Models\Sucursal::where('activo', true)->orderBy('nombre')->get(['id', 'nombre', 'codigo']),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|max:255|unique:users,email',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role'     => 'required|string|exists:roles,name',
            'sucursal_id' => 'nullable|exists:sucursales,id',
        ]);

        $user = User::create([
            'name'     => $request->name,
            'email'    => $request->email,
            'password' => Hash::make($request->password),
        ]);

        $user->assignRole($request->role);

        return redirect()->back();
    }

    public function update(Request $request, User $user)
    {
        $rules = [
            'name'  => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'role'  => 'required|string|exists:roles,name',
            'sucursal_id' => 'nullable|exists:sucursales,id',
        ];

        // Solo validar contraseña si el usuario escribió una nueva
        if ($request->filled('password')) {
            $rules['password'] = ['confirmed', Rules\Password::defaults()];
        }

        $request->validate($rules);

        $user->update([
            'name'  => $request->name,
            'email' => $request->email,
        ]);

        if ($request->filled('password')) {
            $user->update([
                'password' => Hash::make($request->password),
            ]);
        }

        $user->syncRoles([$request->role]);

        return redirect()->back();
    }

    public function destroy(User $user)
    {
        if (auth()->id() === $user->id) {
            return redirect()->back()->withErrors([
                'error' => 'No puedes eliminar tu propio usuario mientras tienes la sesión activa.',
            ]);
        }

        $user->delete();

        return redirect()->back();
    }
}