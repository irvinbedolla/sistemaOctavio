<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('scoutings', function (Blueprint $table) {
            if (!Schema::hasColumn('scoutings', 'fecha_montaje_fin')) {
                $table->date('fecha_montaje_fin')->nullable()->after('hora_montaje');
                $table->string('hora_montaje_fin', 15)->nullable()->after('fecha_montaje_fin');
            }
            if (!Schema::hasColumn('scoutings', 'fecha_ensayo_fin')) {
                $table->date('fecha_ensayo_fin')->nullable()->after('hora_ensayo');
                $table->string('hora_ensayo_fin', 15)->nullable()->after('fecha_ensayo_fin');
            }
            if (!Schema::hasColumn('scoutings', 'fecha_evento_fin')) {
                $table->date('fecha_evento_fin')->nullable()->after('hora_evento');
                $table->string('hora_evento_fin', 15)->nullable()->after('fecha_evento_fin');
            }
            if (!Schema::hasColumn('scoutings', 'fecha_desmontaje_fin')) {
                $table->date('fecha_desmontaje_fin')->nullable()->after('hora_desmontaje');
                $table->string('hora_desmontaje_fin', 15)->nullable()->after('fecha_desmontaje_fin');
            }
        });

        Schema::table('scouting_asignaciones', function (Blueprint $table) {
            if (!Schema::hasColumn('scouting_asignaciones', 'tecnico_user_id')) {
                $table->unsignedBigInteger('tecnico_user_id')->nullable()->index()->after('proveedor_id');
            }
        });
    }

    public function down(): void
    {
        Schema::table('scoutings', function (Blueprint $table) {
            $table->dropColumn([
                'fecha_montaje_fin',
                'hora_montaje_fin',
                'fecha_ensayo_fin',
                'hora_ensayo_fin',
                'fecha_evento_fin',
                'hora_evento_fin',
                'fecha_desmontaje_fin',
                'hora_desmontaje_fin',
            ]);
        });

        Schema::table('scouting_asignaciones', function (Blueprint $table) {
            $table->dropColumn('tecnico_user_id');
        });
    }
};