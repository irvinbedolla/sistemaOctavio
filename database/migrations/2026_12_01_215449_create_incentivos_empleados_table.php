<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('incentivos_empleados', function (Blueprint $table) {
            $table->id();
            $table->foreignId('empleado_id')->constrained('empleados')->cascadeOnDelete();
            $table->string('incentivo'); // Recompensa o bono ofrecido
            $table->string('motivo')->nullable();
            $table->text('logro')->nullable();
            $table->text('meta')->nullable();
            $table->date('fecha_inicio');
            $table->date('fecha_fin');
            // Estatus del objetivo: pendiente, logrado, no_logrado
            $table->enum('estatus_objetivo', ['pendiente', 'logrado', 'no_logrado'])->default('pendiente');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('incentivos_empleados');
    }
};