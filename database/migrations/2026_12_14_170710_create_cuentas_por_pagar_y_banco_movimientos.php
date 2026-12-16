<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('compras', function (Blueprint $table) {
            if (!Schema::hasColumn('compras', 'factura')) {
                $table->string('factura', 100)->nullable()->after('folio');
            }
            if (!Schema::hasColumn('compras', 'fecha_vencimiento')) {
                $table->date('fecha_vencimiento')->nullable()->after('fecha');
            }
            if (!Schema::hasColumn('compras', 'fecha_pago')) {
                $table->date('fecha_pago')->nullable()->after('fecha_vencimiento');
            }
            if (!Schema::hasColumn('compras', 'estatus_pago')) {
                $table->string('estatus_pago', 20)->default('pendiente')->after('estatus');
            }
            if (!Schema::hasColumn('compras', 'banco_id')) {
                $table->foreignId('banco_id')->nullable()->after('estatus_pago')->constrained('bancos')->nullOnDelete();
            }
        });

        if (!Schema::hasTable('banco_movimientos')) {
            Schema::create('banco_movimientos', function (Blueprint $table) {
                $table->id();
                $table->foreignId('sucursal_id')->nullable()->constrained('sucursales')->nullOnDelete();
                $table->foreignId('banco_id')->constrained('bancos')->cascadeOnDelete();
                $table->foreignId('compra_id')->nullable()->constrained('compras')->nullOnDelete();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->date('fecha');
                $table->enum('tipo', ['cargo', 'abono'])->default('cargo');
                $table->string('concepto', 255);
                $table->string('referencia', 100)->nullable();
                $table->decimal('monto', 14, 2);
                $table->decimal('saldo_anterior', 14, 2)->default(0);
                $table->decimal('saldo_nuevo', 14, 2)->default(0);
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('banco_movimientos');

        Schema::table('compras', function (Blueprint $table) {
            if (Schema::hasColumn('compras', 'banco_id')) {
                $table->dropConstrainedForeignId('banco_id');
            }
            foreach (['factura', 'fecha_vencimiento', 'fecha_pago', 'estatus_pago'] as $col) {
                if (Schema::hasColumn('compras', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};