<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('calendario_eventos', function (Blueprint $table) {
            if (!Schema::hasColumn('calendario_eventos', 'origen_tipo')) {
                $table->string('origen_tipo', 40)->nullable()->index(); // mensaje, scouting, renta, compra
            }
            if (!Schema::hasColumn('calendario_eventos', 'origen_id')) {
                $table->unsignedBigInteger('origen_id')->nullable()->index();
            }
            if (!Schema::hasColumn('calendario_eventos', 'origen_url')) {
                $table->string('origen_url', 255)->nullable();
            }
            if (!Schema::hasColumn('calendario_eventos', 'resumen')) {
                $table->text('resumen')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('calendario_eventos', function (Blueprint $table) {
            $table->dropColumn(['origen_tipo', 'origen_id', 'origen_url', 'resumen']);
        });
    }
};