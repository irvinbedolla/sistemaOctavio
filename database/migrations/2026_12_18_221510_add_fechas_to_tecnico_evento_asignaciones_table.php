<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tecnico_evento_asignaciones', function (Blueprint $table) {
            if (!Schema::hasColumn('tecnico_evento_asignaciones', 'fecha_inicio')) {
                $table->date('fecha_inicio')->nullable()->after('evento');
            }
            if (!Schema::hasColumn('tecnico_evento_asignaciones', 'fecha_fin')) {
                $table->date('fecha_fin')->nullable()->after('fecha_inicio');
            }
            if (!Schema::hasColumn('tecnico_evento_asignaciones', 'hora_inicio')) {
                $table->time('hora_inicio')->nullable()->after('fecha_fin');
            }
            if (!Schema::hasColumn('tecnico_evento_asignaciones', 'hora_fin')) {
                $table->time('hora_fin')->nullable()->after('hora_inicio');
            }
        });
    }

    public function down(): void
    {
        Schema::table('tecnico_evento_asignaciones', function (Blueprint $table) {
            $cols = array_filter(
                ['fecha_inicio', 'fecha_fin', 'hora_inicio', 'hora_fin'],
                fn ($c) => Schema::hasColumn('tecnico_evento_asignaciones', $c)
            );
            if (!empty($cols)) {
                $table->dropColumn($cols);
            }
        });
    }
};