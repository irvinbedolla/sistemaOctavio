<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('ventas')) {
            Schema::table('ventas', function (Blueprint $table) {
                if (!Schema::hasColumn('ventas', 'factura_folio')) {
                    $table->string('factura_folio', 50)->nullable()->after('facturada');
                }
                if (!Schema::hasColumn('ventas', 'fecha_factura')) {
                    $table->date('fecha_factura')->nullable()->after('factura_folio');
                }
                if (!Schema::hasColumn('ventas', 'fecha_pago')) {
                    $table->date('fecha_pago')->nullable()->after('fecha_factura');
                }
                if (!Schema::hasColumn('ventas', 'estatus_cobro')) {
                    // pendiente | vencida | pagada
                    $table->string('estatus_cobro', 20)->default('pendiente')->after('fecha_pago');
                }
                if (!Schema::hasColumn('ventas', 'banco_cobro_id')) {
                    $table->foreignId('banco_cobro_id')->nullable()->after('estatus_cobro')
                        ->constrained('bancos')->nullOnDelete();
                }
            });
        }

        $tablaRentas = Schema::hasTable('rentas')
            ? 'rentas'
            : (Schema::hasTable('cotizacion_rentas') ? 'cotizacion_rentas' : null);

        if ($tablaRentas) {
            Schema::table($tablaRentas, function (Blueprint $table) use ($tablaRentas) {
                if (!Schema::hasColumn($tablaRentas, 'factura_folio')) {
                    $table->string('factura_folio', 50)->nullable();
                }
                if (!Schema::hasColumn($tablaRentas, 'fecha_factura')) {
                    $table->date('fecha_factura')->nullable();
                }
                if (!Schema::hasColumn($tablaRentas, 'fecha_pago')) {
                    $table->date('fecha_pago')->nullable();
                }
                if (!Schema::hasColumn($tablaRentas, 'estatus_cobro')) {
                    $table->string('estatus_cobro', 20)->default('pendiente');
                }
                if (!Schema::hasColumn($tablaRentas, 'banco_cobro_id')) {
                    $table->foreignId('banco_cobro_id')->nullable()
                        ->constrained('bancos')->nullOnDelete();
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('ventas')) {
            Schema::table('ventas', function (Blueprint $table) {
                $table->dropConstrainedForeignId('banco_cobro_id');
                $table->dropColumn(['factura_folio', 'fecha_factura', 'fecha_pago', 'estatus_cobro']);
            });
        }
    }
};