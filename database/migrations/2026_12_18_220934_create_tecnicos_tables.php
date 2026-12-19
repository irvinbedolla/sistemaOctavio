<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Categorías de Técnicos y su comisión
        Schema::create('tecnico_categorias', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sucursal_id')->nullable()->index();
            $table->string('nombre', 150);
            $table->decimal('comision', 10, 2)->default(0);
            $table->boolean('activo')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });

        // 2. Asignación de Eventos a Técnicos
        Schema::create('tecnico_evento_asignaciones', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sucursal_id')->nullable()->index();
            $table->string('contrato', 60)->nullable();
            $table->string('evento', 255);
            $table->foreignId('user_id') // Técnico asignado
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->foreignId('tecnico_categoria_id')
                ->nullable()
                ->constrained('tecnico_categorias')
                ->nullOnDelete();
            $table->string('actividad', 255)->nullable();
            $table->decimal('comision', 10, 2)->default(0);
            $table->string('estatus_pago', 30)->default('Pendiente'); // Pendiente, Aprobado, Cancelado
            $table->timestamps();
            $table->softDeletes();
        });

        // 3. Revisiones dinámicas (1 a varios usuarios que aprueban o cancelan)
        Schema::create('tecnico_evento_revisiones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('asignacion_id')
                ->constrained('tecnico_evento_asignaciones')
                ->cascadeOnDelete();
            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();
            $table->string('estatus', 30)->default('Pendiente'); // Pendiente, Aprobado, Cancelado
            $table->text('comentarios')->nullable();
            $table->timestamp('revisado_at')->nullable();
            $table->timestamps();

            $table->unique(['asignacion_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tecnico_evento_revisiones');
        Schema::dropIfExists('tecnico_evento_asignaciones');
        Schema::dropIfExists('tecnico_categorias');
    }
};