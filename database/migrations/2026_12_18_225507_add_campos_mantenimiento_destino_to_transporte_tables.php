<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('transporte_mantenimientos')) {
            Schema::table('transporte_mantenimientos', function (Blueprint $table) {
                if (!Schema::hasColumn('transporte_mantenimientos', 'proveedor')) {
                    $table->string('proveedor', 200)->nullable()->after('tipo');
                }
            });
        }

        if (Schema::hasTable('transporte_bitacora_destinos')) {
            Schema::table('transporte_bitacora_destinos', function (Blueprint $table) {
                if (!Schema::hasColumn('transporte_bitacora_destinos', 'ruta')) {
                    $table->string('ruta', 255)->nullable()->after('destino');
                }
                if (!Schema::hasColumn('transporte_bitacora_destinos', 'casetas')) {
                    $table->string('casetas', 255)->nullable()->after('ruta');
                }
                if (!Schema::hasColumn('transporte_bitacora_destinos', 'costo')) {
                    $table->decimal('costo', 10, 2)->nullable()->after('casetas');
                }
                if (!Schema::hasColumn('transporte_bitacora_destinos', 'paradas')) {
                    $table->string('paradas', 255)->nullable()->after('costo');
                }
                if (!Schema::hasColumn('transporte_bitacora_destinos', 'kilometraje')) {
                    $table->string('kilometraje', 100)->nullable()->after('paradas');
                }
                if (!Schema::hasColumn('transporte_bitacora_destinos', 'tiempo_estimado')) {
                    $table->string('tiempo_estimado', 100)->nullable()->after('kilometraje');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('transporte_mantenimientos') && Schema::hasColumn('transporte_mantenimientos', 'proveedor')) {
            Schema::table('transporte_mantenimientos', function (Blueprint $table) {
                $table->dropColumn('proveedor');
            });
        }

        if (Schema::hasTable('transporte_bitacora_destinos')) {
            Schema::table('transporte_bitacora_destinos', function (Blueprint $table) {
                $cols = array_filter(
                    ['ruta', 'casetas', 'costo', 'paradas', 'kilometraje', 'tiempo_estimado'],
                    fn ($c) => Schema::hasColumn('transporte_bitacora_destinos', $c)
                );
                if (!empty($cols)) {
                    $table->dropColumn($cols);
                }
            });
        }
    }
};