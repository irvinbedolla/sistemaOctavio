<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rentas', function (Blueprint $table) {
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

            // Venue y Vendedor
            $table->foreignId('venue_id')->nullable()->constrained('venues')->nullOnDelete();
            $table->foreignId('vendedor_id')->nullable()->constrained('empleados')->nullOnDelete();
            $table->string('vendedor_email', 150)->nullable();

            // Condiciones comerciales
            $table->string('vigencia', 100)->nullable();
            $table->enum('moneda', ['MXN', 'USD'])->default('MXN');
            $table->string('forma_pago', 255)->nullable();
            $table->text('notas')->nullable();

            // Fechas y horas (Inicio y Fin de cada etapa)
            $table->dateTime('montaje_inicio')->nullable();
            $table->dateTime('montaje_fin')->nullable();
            $table->dateTime('ensayos_inicio')->nullable();
            $table->dateTime('ensayos_fin')->nullable();
            $table->dateTime('evento_inicio')->nullable();
            $table->dateTime('evento_fin')->nullable();
            $table->dateTime('desmontaje_inicio')->nullable();
            $table->dateTime('desmontaje_fin')->nullable();

            // Rango global calculado (desde la primera hasta la última fecha)
            $table->dateTime('fecha_salida')->nullable();
            $table->dateTime('fecha_regreso')->nullable();

            // Totales
            $table->decimal('subtotal', 14, 2)->default(0);
            $table->decimal('descuento', 14, 2)->default(0);
            $table->decimal('importe', 14, 2)->default(0);
            $table->decimal('iva', 14, 2)->default(0);
            $table->decimal('total', 14, 2)->default(0);

            // Estatus y control de contrato/inventario
            // cotizacion | contrato | devuelta | cancelada
            $table->string('estatus', 25)->default('cotizacion');
            $table->string('contrato_folio', 30)->nullable();
            $table->timestamp('contrato_generado_at')->nullable();
            $table->boolean('inventario_descontado')->default(false);
            $table->boolean('facturada')->default(false);

            $table->timestamps();
        });

        Schema::create('renta_detalles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('renta_id')->constrained('rentas')->cascadeOnDelete();
            $table->foreignId('articulo_id')->constrained('articulos')->restrictOnDelete();
            $table->foreignId('area_id')->nullable()->constrained('areas')->nullOnDelete();
            $table->string('area_nombre', 150)->nullable();
            $table->string('descripcion', 255);
            $table->decimal('cantidad', 12, 2);
            $table->integer('dias')->default(1);
            $table->decimal('precio_unitario', 14, 2);
            $table->decimal('subtotal', 14, 2);
            $table->timestamps();
        });

        Schema::create('renta_apartados', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->nullable()->constrained('sucursales')->nullOnDelete();
            $table->foreignId('renta_id')->constrained('rentas')->cascadeOnDelete();
            $table->foreignId('articulo_id')->constrained('articulos')->cascadeOnDelete();
            $table->decimal('cantidad', 12, 2);
            $table->dateTime('fecha_inicio');
            $table->dateTime('fecha_fin');
            // activo | devuelto | cancelado
            $table->string('estatus', 20)->default('activo');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('renta_apartados');
        Schema::dropIfExists('renta_detalles');
        Schema::dropIfExists('rentas');
    }
};