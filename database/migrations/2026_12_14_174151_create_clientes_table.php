<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clientes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->nullable()->constrained('sucursales')->nullOnDelete();
            $table->foreignId('vendedor_id')->nullable()->constrained('empleados')->nullOnDelete();

            // Datos de Cliente
            $table->string('nombre', 255); // Razón social / Nombre del cliente
            $table->string('nombre_comercial', 255)->nullable();
            $table->string('rfc', 20)->nullable();
            $table->string('precio', 50)->nullable(); // Lista o tarifa de precio asignada (ej. Precio 1..5 o texto)
            $table->decimal('linea_credito', 14, 2)->default(0);
            $table->integer('dias_credito')->default(0);

            // Dirección del Cliente
            $table->string('calle', 255)->nullable();
            $table->string('no_exterior', 50)->nullable();
            $table->string('no_interior', 50)->nullable();
            $table->string('colonia', 150)->nullable();
            $table->string('cp', 15)->nullable();
            $table->string('municipio', 150)->nullable();
            $table->string('estado', 150)->nullable();
            $table->string('pais', 100)->default('México');

            // Documentos (rutas en storage)
            $table->string('acta_constitutiva_path')->nullable();
            $table->string('poder_notarial_path')->nullable();
            $table->string('alta_hacienda_path')->nullable();
            $table->string('domicilio_fiscal_path')->nullable();
            $table->string('ine_path')->nullable();
            $table->string('situacion_fiscal_path')->nullable();

            // 3 Contactos del Cliente
            $table->string('contacto_1_nombre', 150)->nullable();
            $table->string('contacto_1_telefono', 40)->nullable();
            $table->string('contacto_1_celular', 40)->nullable();
            $table->string('contacto_1_email', 150)->nullable();

            $table->string('contacto_2_nombre', 150)->nullable();
            $table->string('contacto_2_telefono', 40)->nullable();
            $table->string('contacto_2_celular', 40)->nullable();
            $table->string('contacto_2_email', 150)->nullable();

            $table->string('contacto_3_nombre', 150)->nullable();
            $table->string('contacto_3_telefono', 40)->nullable();
            $table->string('contacto_3_celular', 40)->nullable();
            $table->string('contacto_3_email', 150)->nullable();

            // Redes sociales / Web opcionales
            $table->string('facebook', 255)->nullable();
            $table->string('instagram', 255)->nullable();
            $table->string('twitter', 255)->nullable();
            $table->string('sitio_web', 255)->nullable();

            $table->boolean('activo')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clientes');
    }
};