<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Illuminate\Support\Facades\Hash;

class RolesAndAdminSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Limpiar caché de permisos
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // 2. Crear Permisos por módulo
        $permisos = [
            'usuarios.ver',
            'usuarios.crear',
            'usuarios.editar',
            'usuarios.eliminar',
            'equipos.ver',
            'equipos.gestionar',
            'rentas.crear',
            'rentas.ver_finanzas',
        ];

        foreach ($permisos as $permiso) {
            Permission::firstOrCreate(['name' => $permiso]);
        }

        // 3. Crear Roles y asignarles sus permisos
        $admin = Role::firstOrCreate(['name' => 'Administrador']);
        $admin->syncPermissions(Permission::all()); // Tiene todos los permisos

        $operador = Role::firstOrCreate(['name' => 'Operador de Renta']);
        $operador->syncPermissions(['equipos.ver', 'rentas.crear']);

        $tecnico = Role::firstOrCreate(['name' => 'Técnico / Almacén']);
        $tecnico->syncPermissions(['equipos.ver', 'equipos.gestionar']);

        // 4. Crear tu usuario Administrador inicial
        $user = User::firstOrCreate(
            ['email' => 'admin@sistema.com'],
            [
                'name'     => 'Irvin Bedolla',
                'password' => Hash::make('password123'),
            ]
        );

        $user->assignRole($admin);
    }
}