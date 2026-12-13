<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('compra_historiales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->constrained('sucursales')->cascadeOnDelete();
            $table->foreignId('compra_id')->constrained('compras')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('accion', 60); // creada, estatus_cambiado, inventario_ingresado, inventario_revertido, editada
            $table->string('estatus_anterior', 30)->nullable();
            $table->string('estatus_nuevo', 30)->nullable();
            $table->text('detalle')->nullable();
            $table->timestamps();

            $table->index(['sucursal_id', 'compra_id', 'created_at'], 'idx_comp_hist_suc_comp');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('compra_historiales');
    }
};