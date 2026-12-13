<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('caja_chica_movimientos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->constrained('sucursales')->cascadeOnDelete();
            $table->foreignId('empleado_id')->nullable()->constrained('empleados')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('fecha');
            $table->unsignedTinyInteger('periodo_mes');
            $table->unsignedSmallInteger('periodo_anio');
            $table->string('proveedor', 180)->nullable();
            $table->string('factura', 80)->default('S/F');
            $table->text('material');
            $table->decimal('importe', 12, 2)->default(0);
            $table->decimal('iva', 12, 2)->default(0);
            $table->decimal('ieps', 12, 2)->default(0);
            $table->decimal('total', 12, 2)->default(0);
            $table->string('comprobante_path')->nullable();
            $table->timestamps();

            $table->index(['sucursal_id', 'periodo_anio', 'periodo_mes'], 'idx_cc_mov_sucursal_periodo');
        });

        Schema::create('caja_chica_incrementos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->constrained('sucursales')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('fecha');
            $table->unsignedTinyInteger('periodo_mes');
            $table->unsignedSmallInteger('periodo_anio');
            $table->enum('tipo', ['fondo_inicial', 'incremento'])->default('incremento');
            $table->decimal('cantidad', 12, 2);
            $table->string('motivo', 255);
            $table->enum('estatus', ['pendiente', 'aprobado', 'rechazado'])->default('pendiente');
            $table->timestamps();

            $table->index(['sucursal_id', 'periodo_anio', 'periodo_mes'], 'idx_cc_inc_sucursal_periodo');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('caja_chica_incrementos');
        Schema::dropIfExists('caja_chica_movimientos');
    }
};