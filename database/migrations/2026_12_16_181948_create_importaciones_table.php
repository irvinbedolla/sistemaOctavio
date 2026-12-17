<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('importaciones')) {
            Schema::create('importaciones', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('sucursal_id')->nullable()->index();
                $table->string('folio', 40)->unique();
                $table->date('fecha');
                $table->unsignedBigInteger('compra_id')->index(); // Orden de Compra Internacional
                $table->string('pedimento', 80)->nullable();
                $table->date('fecha_pedimento')->nullable();
                $table->date('fecha_llegada_estimada')->nullable();
                $table->string('origen', 120)->nullable();
                $table->string('equipo_resumen', 255)->nullable();
                $table->string('compania_flete', 150)->nullable();
                $table->unsignedBigInteger('logistica_proveedor_id')->nullable()->index();
                $table->string('compania_logistica_nombre', 150)->nullable();
                $table->string('estatus', 40)->default('en_transito'); // en_transito, en_aduana, liberada, entregada
                $table->string('documento_pedimento')->nullable();
                $table->string('documento_guia')->nullable();
                $table->text('observaciones')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('importaciones');
    }
};