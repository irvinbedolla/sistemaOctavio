<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('empleados', function (Blueprint $table) {
            $table->id();

            // 1. Datos Generales y Laborales
            $table->date('fecha_ingreso');
            $table->string('nombre');
            $table->date('fecha_nacimiento')->nullable();
            $table->string('direccion')->nullable();
            $table->string('colonia')->nullable();
            $table->string('municipio')->nullable();
            $table->string('estado')->nullable();
            $table->string('codigo_postal', 10)->nullable();
            $table->string('tipo_sangre', 10)->nullable();
            $table->string('enfermedad_cronica')->nullable();
            $table->string('estado_civil', 50)->nullable();
            $table->string('puesto');
            $table->decimal('sueldo', 10, 2)->nullable();
            $table->string('telefono_celular', 20)->nullable();
            $table->string('telefono_casa', 20)->nullable();
            $table->string('email')->nullable();

            // 2. Documentos (Números / Claves)
            $table->string('rfc', 13)->nullable()->unique();
            $table->string('no_imss', 20)->nullable();
            $table->string('curp', 18)->nullable()->unique();
            $table->string('no_cartilla', 30)->nullable();
            $table->string('no_licencia', 30)->nullable();

            // 2b. Documentos (Rutas de Archivos PDF / Imagen)
            $table->string('licencia_path')->nullable();
            $table->string('comp_domicilio_path')->nullable();
            $table->string('comp_estudios_path')->nullable();
            $table->string('ine_path')->nullable();
            $table->string('pasaporte_path')->nullable();
            $table->string('visa_path')->nullable();

            // 3. Contacto de Emergencia y Familia
            $table->string('contacto_emergencia')->nullable();
            $table->string('parentesco', 60)->nullable();
            $table->string('telefono_emergencia', 20)->nullable();
            $table->string('domicilio_contacto')->nullable();
            $table->string('nombre_conyuge')->nullable();
            $table->json('hijos')->nullable(); // Permite guardar 1, 2 o más hijos dinámicamente

            $table->boolean('activo')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('empleados');
    }
};