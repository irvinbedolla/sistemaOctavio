<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('unidades_metricas', function (Blueprint $table) {
            $table->id();
            $table->string('clave', 20)->unique(); // Ej: KGM, LTR, MTR, PZA, H87
            $table->string('nombre');              // Ej: Kilogramo, Litro, Metro, Pieza
            $table->string('abreviatura', 20);     // Ej: kg, L, m, pza
            $table->boolean('activo')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('unidad_metricas');
    }
};
