<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('contabilidad_impuestos_mensuales')) {
            Schema::create('contabilidad_impuestos_mensuales', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('sucursal_id')->nullable()->index();
                $table->unsignedSmallInteger('anio');
                $table->unsignedTinyInteger('mes'); // 1 a 12
                $table->decimal('isr_retenido', 14, 2)->default(0);
                $table->decimal('isr_sueldos', 14, 2)->default(0);
                $table->decimal('iva_retenido', 14, 2)->default(0);
                $table->decimal('isr_causado', 14, 2)->default(0);
                $table->text('notas')->nullable();
                $table->timestamps();

                $table->unique(['sucursal_id', 'anio', 'mes'], 'impuestos_sucursal_anio_mes_unique');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('contabilidad_impuestos_mensuales');
    }
};