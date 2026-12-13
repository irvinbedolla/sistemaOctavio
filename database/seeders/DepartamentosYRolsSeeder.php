<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Departamento;
use App\Models\User;
use Spatie\Permission\Models\Role;

class DepartamentosYRolsSeeder extends Seeder
{
    public function run(): void
    {
        $departamentos = [
            'Dirección', 'Admin', 'R. Humanos', 'Contabilidad', 'Comp. Nac.',
            'Comp. Int.', 'Importación', 'Logística', 'Mantto.', 'Intendencia',
            'Rentas', 'Ventas', 'Servicio', 'Capacitación', 'Técnicos',
            'Transporte', 'Estr. y motores', 'Almacén', 'D. Gráfico', 'Display'
        ];

        foreach ($departamentos as $nombre) {
            Departamento::firstOrCreate(['nombre' => $nombre]);
        }

        Role::firstOrCreate(['name' => 'Super Usuario']);
        Role::firstOrCreate(['name' => 'Jefe de Departamento']);
        Role::firstOrCreate(['name' => 'Usuario Estándar']);

        // Asignar Super Usuario y departamento Dirección al admin existente
        $admin = User::where('email', 'admin@sistema.com')->first();
        if ($admin) {
            $admin->syncRoles(['Super Usuario']);
            $dir = Departamento::where('nombre', 'Dirección')->first();
            $admin->update(['departamento_id' => $dir?->id]);
        }
    }
}