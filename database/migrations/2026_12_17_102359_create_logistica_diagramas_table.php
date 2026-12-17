<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('logistica_diagramas')) {
            Schema::create('logistica_diagramas', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('sucursal_id')->nullable()->index();
                $table->unsignedBigInteger('area_id')->nullable()->index();
                $table->string('empresa', 150)->nullable();
                $table->string('titulo', 200);
                $table->date('fecha_inicio');
                $table->date('fecha_fin');
                $table->time('hora_inicio')->default('08:00:00');
                $table->time('hora_fin')->default('18:00:00');
                $table->string('color', 20)->default('#0284c7');
                $table->unsignedBigInteger('creado_por')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('logistica_diagramas');
    }
};