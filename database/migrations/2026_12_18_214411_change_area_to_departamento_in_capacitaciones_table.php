<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('capacitaciones', function (Blueprint $table) {
            if (Schema::hasColumn('capacitaciones', 'area_id')) {
                $table->renameColumn('area_id', 'departamento_id');
            } else {
                $table->unsignedBigInteger('departamento_id')->nullable()->after('folio')->index();
            }
        });
    }

    public function down(): void
    {
        Schema::table('capacitaciones', function (Blueprint $table) {
            if (Schema::hasColumn('capacitaciones', 'departamento_id')) {
                $table->renameColumn('departamento_id', 'area_id');
            }
        });
    }
};