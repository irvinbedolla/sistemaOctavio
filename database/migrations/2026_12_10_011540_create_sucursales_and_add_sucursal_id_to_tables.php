<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('sucursales')) {
            Schema::create('sucursales', function (Blueprint $table) {
                $table->id();
                $table->foreignId('empresa_id')->constrained('empresas')->cascadeOnDelete();
                $table->string('nombre'); // Ej: CDMX, Cancún
                $table->string('codigo', 20)->nullable(); // Ej: CDMX, CUN
                $table->string('ciudad')->nullable();
                $table->string('direccion')->nullable();
                $table->string('telefono', 30)->nullable();
                $table->boolean('activo')->default(true);
                $table->timestamps();
            });
        }

        // Agregar sucursal_id a usuarios (null = Dirección General / acceso multi-sucursal)
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'sucursal_id')) {
                $table->foreignId('sucursal_id')->nullable()->after('id')
                    ->constrained('sucursales')->nullOnDelete();
            }
        });

        // Tablas operativas independientes por sucursal
        $tablas = [
            'articulos',
            'almacenes',
            'ubicaciones',
            'proveedores',
            'reservas',
            'cortes_caja',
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
        $tablas = ['articulos', 'almacenes', 'ubicaciones', 'proveedores', 'reservas', 'cortes_caja'];
        foreach ($tablas as $tabla) {
            if (Schema::hasTable($tabla) && Schema::hasColumn($tabla, 'sucursal_id')) {
                Schema::table($tabla, function (Blueprint $table) {
                    $table->dropConstrainedForeignId('sucursal_id');
                });
            }
        }

        if (Schema::hasColumn('users', 'sucursal_id')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropConstrainedForeignId('sucursal_id');
            });
        }

        Schema::dropIfExists('sucursales');
    }
};