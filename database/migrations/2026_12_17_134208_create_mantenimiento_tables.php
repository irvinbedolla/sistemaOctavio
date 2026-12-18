<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('zonas_trabajo', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->nullable()->constrained('sucursales')->nullOnDelete();
            $table->string('tipo_zona', 50); // CASA, OFICINA, BODEGA
            $table->string('nombre');
            $table->string('ubicacion')->nullable();
            $table->timestamps();
        });

        Schema::create('actividades_mantenimiento', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->nullable()->constrained('sucursales')->nullOnDelete();
            $table->string('nombre');
            $table->timestamps();
        });

        Schema::create('mantenimientos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->nullable()->constrained('sucursales')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();

            // Relaciones legacy (empleado_id, id_zona, profesion_id)
            $table->unsignedBigInteger('empleado_id')->nullable(); // Quien lo solicita
            $table->foreignId('zona_trabajo_id')->nullable()->constrained('zonas_trabajo')->nullOnDelete();
            $table->foreignId('actividad_id')->nullable()->constrained('actividades_mantenimiento')->nullOnDelete();

            $table->string('titulo')->nullable(); // Título para el calendario
            $table->string('realizo')->nullable(); // empleado2_id en legacy (era input de texto)
            $table->text('especificar')->nullable();
            $table->text('diagnostico')->nullable();

            $table->date('fecha_inicio')->nullable();
            $table->time('hora_inicio')->nullable();
            $table->date('fecha_fin')->nullable();
            $table->time('hora_fin')->nullable();

            $table->string('autorizo')->nullable();
            $table->string('superviso')->nullable();
            $table->string('estado', 30)->default('NORMAL'); // NORMAL, URGENTE, PENDIENTE, EN PROCESO, EJECUTADO, PROGRAMADO
            $table->string('revisado')->nullable();
            $table->text('material')->nullable();
            $table->text('nota')->nullable();
            $table->boolean('validado')->default(false); // NO / SI en tabla

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mantenimientos');
        Schema::dropIfExists('actividades_mantenimiento');
        Schema::dropIfExists('zonas_trabajo');
    }
};