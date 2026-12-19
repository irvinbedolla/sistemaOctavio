<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('ordenes_servicio') && !Schema::hasColumn('ordenes_servicio', 'sucursal_id')) {
            Schema::table('ordenes_servicio', function (Blueprint $table) {
                $table->unsignedBigInteger('sucursal_id')->nullable()->after('id')->index();
            });
        }

        if (Schema::hasTable('over_holds') && !Schema::hasColumn('over_holds', 'sucursal_id')) {
            Schema::table('over_holds', function (Blueprint $table) {
                $table->unsignedBigInteger('sucursal_id')->nullable()->after('id')->index();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('ordenes_servicio') && Schema::hasColumn('ordenes_servicio', 'sucursal_id')) {
            Schema::table('ordenes_servicio', function (Blueprint $table) {
                $table->dropColumn('sucursal_id');
            });
        }

        if (Schema::hasTable('over_holds') && Schema::hasColumn('over_holds', 'sucursal_id')) {
            Schema::table('over_holds', function (Blueprint $table) {
                $table->dropColumn('sucursal_id');
            });
        }
    }
};