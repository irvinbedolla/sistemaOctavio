<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('proveedores', function (Blueprint $table) {
            $table->id();

            // Datos de Proveedor
            $table->foreignId('area_id')->nullable()->constrained('areas')->nullOnDelete();
            $table->foreignId('comprador_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('razon_social');
            $table->string('nombre_comercial')->nullable();
            $table->string('rfc', 15)->nullable();
            $table->decimal('descuento', 6, 2)->default(0);
            $table->decimal('linea_credito', 12, 2)->default(0);
            $table->integer('dias_credito')->default(0);
            $table->enum('tipo_proveedor', ['Nacional', 'Internacional', 'Ambos'])->default('Nacional');

            // Dirección del Proveedor
            $table->string('calle')->nullable();
            $table->string('no_exterior', 30)->nullable();
            $table->string('no_interior', 30)->nullable();
            $table->string('colonia')->nullable();
            $table->string('codigo_postal', 10)->nullable();
            $table->string('municipio')->nullable();
            $table->string('estado')->nullable();
            $table->string('pais')->default('México');

            // Datos Bancarios (Nacionales M.N. y U.S.D.)
            $table->string('banco_mn')->nullable();
            $table->string('cuenta_mn')->nullable();
            $table->string('clabe_mn')->nullable();

            $table->string('banco_usd')->nullable();
            $table->string('cuenta_usd')->nullable();
            $table->string('clabe_usd')->nullable();

            // Datos Bancarios Internacionales (Wire / SWIFT)
            $table->string('beneficiary')->nullable();
            $table->string('beneficiary_bank_name')->nullable();
            $table->string('beneficiary_address')->nullable();
            $table->string('account_intl')->nullable();
            $table->string('swift_code')->nullable();

            // Datos de Contacto (3 Contactos)
            $table->string('contacto_1_nombre')->nullable();
            $table->string('contacto_1_telefono', 30)->nullable();
            $table->string('contacto_1_celular', 30)->nullable();
            $table->string('contacto_1_email')->nullable();

            $table->string('contacto_2_nombre')->nullable();
            $table->string('contacto_2_telefono', 30)->nullable();
            $table->string('contacto_2_celular', 30)->nullable();
            $table->string('contacto_2_email')->nullable();

            $table->string('contacto_3_nombre')->nullable();
            $table->string('contacto_3_telefono', 30)->nullable();
            $table->string('contacto_3_celular', 30)->nullable();
            $table->string('contacto_3_email')->nullable();

            // Web y Redes Sociales
            $table->string('pagina_web')->nullable();
            $table->string('facebook')->nullable();
            $table->string('instagram')->nullable();
            $table->string('twitter')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('proveedores');
    }
};