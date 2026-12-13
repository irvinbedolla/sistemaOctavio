<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        $catalogos = [
            'areas',
            'familias',
            'subfamilias',
            'venues',
            'empleados',
            'puestos',
            'unidades_metricas',
            'bancos',
        ];

        foreach ($catalogos as $tabla) {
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
        $catalogos = [
            'areas',
            'familias',
            'subfamilias',
            'venues',
            'empleados',
            'puestos',
            'unidades_metricas',
            'bancos',
        ];

        foreach ($catalogos as $tabla) {
            if (Schema::hasTable($tabla) && Schema::hasColumn($tabla, 'sucursal_id')) {
                Schema::table($tabla, function (Blueprint $table) {
                    $table->dropConstrainedForeignId('sucursal_id');
                });
            }
        }
    }
};