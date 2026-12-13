<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('prestamos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->constrained('sucursales')->cascadeOnDelete();
            $table->foreignId('empleado_id')->constrained('empleados')->cascadeOnDelete();
            $table->foreignId('banco_id')->nullable()->constrained('bancos')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('fecha');
            $table->string('concepto', 255);
            $table->decimal('importe_prestamo', 12, 2);
            $table->decimal('total_abonado', 12, 2)->default(0);
            $table->decimal('saldo_pendiente', 12, 2);
            $table->enum('estatus', ['activo', 'pagado'])->default('activo');
            $table->timestamps();

            $table->index(['sucursal_id', 'estatus'], 'idx_prestamos_sucursal_estatus');
        });

        Schema::create('prestamo_abonos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->constrained('sucursales')->cascadeOnDelete();
            $table->foreignId('prestamo_id')->constrained('prestamos')->cascadeOnDelete();
            $table->foreignId('banco_id')->nullable()->constrained('bancos')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('fecha');
            $table->decimal('monto', 12, 2);
            $table->string('metodo_pago', 80)->default('Descuento Nómina / Transferencia');
            $table->string('notas', 255)->nullable();
            $table->timestamps();

            $table->index(['sucursal_id', 'prestamo_id'], 'idx_abonos_sucursal_prestamo');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prestamo_abonos');
        Schema::dropIfExists('prestamos');
    }
};