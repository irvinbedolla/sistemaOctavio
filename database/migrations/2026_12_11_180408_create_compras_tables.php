<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('compras', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->constrained('sucursales')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('tipo', ['nacional', 'internacional'])->default('nacional');
            $table->string('folio', 30);
            $table->date('fecha');

            // Comprador (Empleado)
            $table->foreignId('comprador_id')->nullable()->constrained('empleados')->nullOnDelete();
            $table->string('comprador_telefono', 40)->nullable();

            // Proveedor y Contacto
            $table->foreignId('proveedor_id')->constrained('proveedores')->cascadeOnDelete();
            $table->string('contacto_nombre', 150)->nullable();
            $table->string('contacto_email', 150)->nullable();
            $table->string('contacto_celular', 40)->nullable();
            $table->string('origen', 120)->nullable(); // Estado / Ciudad / País de origen

            // Totales
            $table->decimal('subtotal_1', 12, 2)->default(0);
            $table->decimal('descuento_general', 12, 2)->default(0);
            $table->decimal('importe', 12, 2)->default(0); // subtotal_2
            $table->decimal('iva', 12, 2)->default(0);
            $table->decimal('total', 12, 2)->default(0);

            $table->text('notas')->nullable();
            $table->enum('estatus', ['pendiente', 'autorizada', 'recibida', 'cancelada'])->default('pendiente');
            $table->boolean('inventario_aplicado')->default(false);
            $table->timestamps();

            $table->index(['sucursal_id', 'tipo', 'fecha'], 'idx_compras_suc_tipo_fecha');
        });

        Schema::create('compra_detalles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->constrained('sucursales')->cascadeOnDelete();
            $table->foreignId('compra_id')->constrained('compras')->cascadeOnDelete();
            $table->unsignedBigInteger('articulo_id')->nullable();
            $table->string('descripcion', 500);
            $table->decimal('cantidad', 10, 2);
            $table->decimal('precio_unitario', 12, 2);
            $table->decimal('descuento_porcentaje', 5, 2)->default(0);
            $table->decimal('total_linea', 12, 2);
            $table->timestamps();

            $table->index(['sucursal_id', 'compra_id'], 'idx_comp_det_suc_compra');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('compra_detalles');
        Schema::dropIfExists('compras');
    }
};