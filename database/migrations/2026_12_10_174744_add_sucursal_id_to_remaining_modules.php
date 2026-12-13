<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        $tablas = [
            // Catálogos
            'areas',
            'familias',
            'subfamilias',
            'venues',
            'empleados',
            'puestos',
            'unidades_metricas',
            'bancos',

            // Recursos Humanos (ajusta si alguna tabla tiene otro nombre en tu BD)
            'perfiles_empleados',
            'evaluaciones',
            'incentivos',
            'agencias',

            // Calendario
            'eventos',
        ];

        foreach ($tablas as $tabla) {
            if (Schema::hasTable($tabla) && !Schema::hasColumn($tabla, 'sucursal_id')) {
                Schema::table($tabla, function (Blueprint $table) {
                    $table->foreignId('sucursal_id')->nullable()->after('id')
                        ->constrained('sucursales')->cascadeOnDelete();
                });
            }
        }
    }

    public function down(): void
    {
        $tablas = [
            'areas', 'familias', 'subfamilias', 'venues', 'empleados',
            'puestos', 'unidades_metricas', 'bancos',
            'perfiles_empleados', 'evaluaciones', 'incentivos', 'agencias',
            'eventos',
        ];

        foreach ($tablas as $tabla) {
            if (Schema::hasTable($tabla) && Schema::hasColumn($tabla, 'sucursal_id')) {
                Schema::table($tabla, function (Blueprint $table) {
                    $table->dropConstrainedForeignId('sucursal_id');
                });
            }
        }
    }
};