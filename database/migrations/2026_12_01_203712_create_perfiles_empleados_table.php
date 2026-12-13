<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('perfiles_empleados', function (Blueprint $table) {
            $table->id();

            // Puesto y Vacantes
            $table->foreignId('puesto_id')->constrained('puestos')->cascadeOnDelete();
            $table->integer('vacantes')->default(1);

            // Agencias (1, 2 y 3 - Freelance / Reclutamiento)
            $table->string('agencia_1')->nullable();
            $table->string('agencia_2')->nullable();
            $table->string('agencia_3')->nullable();

            // Funciones de Empleado (#1 a #10 en JSON para mantener limpia la tabla)
            $table->json('funciones')->nullable();

            // Perfil requerido
            $table->string('escolaridad')->nullable();
            $table->text('experiencia_laboral')->nullable();
            $table->text('habilidades')->nullable();
            $table->text('conocimientos_generales')->nullable();
            $table->text('conocimientos_especificos')->nullable();

            // Correo destino para envío de vacante
            $table->string('correo_envio')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('perfiles_empleados');
    }
};