<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('scoutings')) {
            Schema::create('scoutings', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('sucursal_id')->nullable()->index();
                $table->string('folio', 40)->unique();
                $table->date('fecha');
                $table->string('hora', 15)->nullable();
                $table->unsignedBigInteger('cliente_id')->nullable()->index();
                $table->string('evento', 255);
                $table->unsignedBigInteger('salon_id')->nullable()->index();
                $table->string('venue_nombre', 255)->nullable();
                $table->text('ubicacion_venue')->nullable();
                $table->string('url_ubicacion', 500)->nullable();
                $table->string('contacto_venue', 255)->nullable();
                $table->string('plano_venue')->nullable(); // Ruta archivo PDF/imagen

                // Cronograma operativo del evento
                $table->date('fecha_montaje')->nullable();
                $table->string('hora_montaje', 15)->nullable();
                $table->date('fecha_ensayo')->nullable();
                $table->string('hora_ensayo', 15)->nullable();
                $table->date('fecha_evento')->nullable();
                $table->string('hora_evento', 15)->nullable();
                $table->date('fecha_desmontaje')->nullable();
                $table->string('hora_desmontaje', 15)->nullable();

                $table->string('estatus', 40)->default('programado'); // programado, en_proceso, realizado, cancelado
                $table->text('observaciones_generales')->nullable();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('scouting_asignaciones')) {
            Schema::create('scouting_asignaciones', function (Blueprint $table) {
                $table->id();
                $table->foreignId('scouting_id')->constrained('scoutings')->cascadeOnDelete();
                $table->unsignedBigInteger('area_id')->nullable()->index();
                $table->string('area_nombre', 150)->nullable();
                $table->unsignedBigInteger('proveedor_id')->nullable()->index();
                $table->string('tecnico', 200)->nullable();
                $table->text('observacion_tecnica')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('scouting_asignaciones');
        Schema::dropIfExists('scoutings');
    }
};