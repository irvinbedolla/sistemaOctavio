<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('intendencia_actividades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->nullable()->constrained('sucursales')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete(); // Quien creó el registro

            // Quién realiza la actividad
            $table->foreignId('responsable_id')->nullable()->constrained('users')->nullOnDelete();

            // Dónde se realiza
            $table->string('categoria', 30)->default('EMPRESA'); // EMPRESA, CASA, APOYO
            $table->string('lugar', 150)->nullable(); // Laboratorio, Show Room, Cocina, Baños, etc.
            $table->foreignId('zona_trabajo_id')->nullable()->constrained('zonas_trabajo')->nullOnDelete();

            // Qué y cuándo
            $table->string('actividad');
            $table->date('fecha')->nullable(); // Opcional: fecha específica
            $table->json('dias_semana')->nullable(); // ['LUN','MAR','MIE','JUE','VIE','SAB']
            $table->time('hora_inicio')->nullable();
            $table->time('hora_fin')->nullable();

            // Seguimiento y herramientas
            $table->text('herramientas')->nullable(); // Escobas, cloro, escalera, etc.
            $table->text('observaciones')->nullable();
            $table->string('prioridad', 20)->default('NORMAL'); // NORMAL, URGENTE
            $table->boolean('completado')->default(false);
            $table->boolean('activo')->default(true);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('intendencia_actividades');
    }
};