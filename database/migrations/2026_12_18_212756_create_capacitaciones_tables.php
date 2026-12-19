<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('capacitaciones', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sucursal_id')->nullable()->index();
            $table->string('folio', 30)->unique();
            $table->unsignedBigInteger('area_id')->nullable()->index();
            $table->string('nombre_curso');
            $table->text('temario_objetivos')->nullable();
            $table->text('evaluacion')->nullable();
            $table->string('instructor')->nullable();
            $table->string('empresa_representa')->nullable();
            $table->string('lugar')->nullable();
            $table->date('fecha')->nullable();
            $table->time('horario')->nullable();
            $table->string('duracion')->nullable();
            $table->string('participantes_texto')->nullable();
            $table->text('documentos_obtenidos')->nullable();
            $table->text('material_trabajo')->nullable();
            $table->string('curso_pdf_path')->nullable();
            $table->string('temario_pdf_path')->nullable();
            $table->string('evaluacion_pdf_path')->nullable();
            $table->string('estatus', 30)->default('Programado');
            $table->boolean('todos_usuarios')->default(false);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('capacitacion_user', function (Blueprint $table) {
            $table->id();
            $table->foreignId('capacitacion_id')
                ->constrained('capacitaciones')
                ->cascadeOnDelete();
            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['capacitacion_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('capacitacion_user');
        Schema::dropIfExists('capacitaciones');
    }
};