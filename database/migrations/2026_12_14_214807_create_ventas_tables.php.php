<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ventas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->nullable()->constrained('sucursales')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->string('folio', 30)->unique();
            $table->date('fecha');

            // Cliente y Contacto
            $table->foreignId('cliente_id')->constrained('clientes')->restrictOnDelete();
            $table->string('contacto_nombre', 150)->nullable();
            $table->string('contacto_email', 150)->nullable();
            $table->string('contacto_celular', 50)->nullable();

            // Vendedor
            $table->foreignId('vendedor_id')->nullable()->constrained('empleados')->nullOnDelete();
            $table->string('vendedor_email', 150)->nullable();
            $table->string('vendedor_celular', 50)->nullable();

            // Condiciones comerciales específicas de Ventas
            $table->enum('moneda', ['MXN', 'USD'])->default('MXN');
            $table->string('vigencia', 150)->nullable();
            $table->string('forma_pago', 150)->nullable();
            $table->string('tiempo_entrega', 150)->nullable();
            $table->string('tiempo_garantia', 150)->nullable();
            $table->string('fob', 150)->nullable();
            $table->text('notas')->nullable();

            // Totales
            $table->decimal('subtotal', 14, 2)->default(0);
            $table->decimal('descuento', 14, 2)->default(0);
            $table->decimal('importe', 14, 2)->default(0);
            $table->decimal('iva', 14, 2)->default(0);
            $table->decimal('total', 14, 2)->default(0);

            // Estatus y control de contrato/inventario
            // cotizacion | contrato (vendida) | cancelada
            $table->string('estatus', 25)->default('cotizacion');
            $table->string('contrato_folio', 30)->nullable();
            $table->timestamp('contrato_generado_at')->nullable();
            $table->boolean('inventario_descontado')->default(false);
            $table->boolean('facturada')->default(false);

            $table->timestamps();
        });

        Schema::create('venta_detalles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('venta_id')->constrained('ventas')->cascadeOnDelete();
            $table->foreignId('articulo_id')->constrained('articulos')->restrictOnDelete();
            $table->foreignId('area_id')->nullable()->constrained('areas')->nullOnDelete();
            $table->string('area_nombre', 150)->nullable();
            $table->string('descripcion', 255);
            $table->decimal('cantidad', 12, 2);
            $table->decimal('precio_unitario', 14, 2);
            $table->decimal('subtotal', 14, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('venta_detalles');
        Schema::dropIfExists('ventas');
    }
};