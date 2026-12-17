<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('logistica_diagramas', function (Blueprint $table) {
            if (!Schema::hasColumn('logistica_diagramas', 'scouting_id')) {
                $table->unsignedBigInteger('scouting_id')->nullable()->after('sucursal_id')->index();
            }
            if (!Schema::hasColumn('logistica_diagramas', 'responsable')) {
                $table->string('responsable', 150)->nullable()->after('empresa');
            }
            if (!Schema::hasColumn('logistica_diagramas', 'notas')) {
                $table->string('notas', 500)->nullable()->after('color');
            }
        });
    }

    public function down(): void
    {
        Schema::table('logistica_diagramas', function (Blueprint $table) {
            $table->dropColumn(['scouting_id', 'responsable', 'notas']);
        });
    }
};