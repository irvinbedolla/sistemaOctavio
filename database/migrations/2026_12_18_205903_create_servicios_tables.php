<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Cabecera: Órdenes de Servicio (enlazadas al calendario y al usuario asignado)
        Schema::create('ordenes_servicio', function (Blueprint $table) {
            $table->id();
            $table->string('folio', 30)->unique();
            $table->foreignId('calendario_evento_id')
                ->nullable()
                ->constrained('calendario_eventos')
                ->nullOnDelete();
            $table->foreignId('cliente_id')
                ->nullable()
                ->constrained('clientes')
                ->nullOnDelete();
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->string('evento')->nullable();
            $table->date('fecha');
            $table->time('hora_inicio')->nullable();
            $table->string('estatus', 30)->default('Pendiente'); // Pendiente, En Diagnóstico, En Reparación, Completado, Entregado
            $table->decimal('total_refacciones', 12, 2)->default(0);
            $table->decimal('total_mano_obra', 12, 2)->default(0);
            $table->decimal('total', 12, 2)->default(0);
            $table->timestamps();
            $table->softDeletes();
        });

        // 2. Detalle: Equipos agregados a cada Orden de Servicio
        Schema::create('orden_servicio_detalles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('orden_servicio_id')
                ->constrained('ordenes_servicio')
                ->cascadeOnDelete();
            $table->foreignId('articulo_id')
                ->nullable()
                ->constrained('articulos')
                ->nullOnDelete();
            $table->string('equipo_texto')->nullable();
            $table->unsignedInteger('cantidad')->default(1);
            $table->text('falla')->nullable();
            $table->text('diagnostico')->nullable();
            $table->decimal('refacciones', 10, 2)->default(0);
            $table->decimal('mano_obra', 10, 2)->default(0);
            $table->decimal('total', 10, 2)->default(0);
            $table->timestamps();
        });

        // 3. Over Hold (mantenimiento mayor / preventivo)
        Schema::create('over_holds', function (Blueprint $table) {
            $table->id();
            $table->text('equipo');
            $table->foreignId('tecnico_encargado_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->date('fecha_actividad');
            $table->string('tecnicos_asignados')->nullable();
            $table->text('observaciones')->nullable();
            $table->string('estatus', 30)->default('Pendiente'); // Pendiente, En Proceso, Completado
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('over_holds');
        Schema::dropIfExists('orden_servicio_detalles');
        Schema::dropIfExists('ordenes_servicio');
    }
};