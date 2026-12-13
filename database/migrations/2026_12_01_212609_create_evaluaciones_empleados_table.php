<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('evaluaciones_empleados', function (Blueprint $table) {
            $table->id();
            $table->foreignId('empleado_id')->constrained('empleados')->cascadeOnDelete();
            $table->string('evaluador');
            $table->date('fecha_evaluacion');
            $table->json('puntos')->nullable(); // Puntos #1 al #10
            $table->string('archivo_firmado_path')->nullable(); // PDF subido posterior al registro
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('evaluaciones_empleados');
    }
};