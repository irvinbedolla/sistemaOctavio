<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Vehículos (Transporte + Caja Seca + Rampa + Documentación Vehicular)
        Schema::create('transporte_vehiculos', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sucursal_id')->nullable()->index();

            // Datos Transporte
            $table->string('pro_tra', 150)->nullable();
            $table->string('mar_tra', 100)->nullable();
            $table->string('mod_tra', 100)->nullable();
            $table->string('ano_tra', 10)->nullable();
            $table->string('pla_tra', 50)->nullable();
            $table->string('vei_tra', 100)->nullable();
            $table->string('ser_tra', 100)->nullable();
            $table->string('mot_tra', 100)->nullable();
            $table->string('cil_tra', 50)->nullable();
            $table->string('ejes_tra', 30)->nullable();
            $table->string('tras_tra', 50)->nullable();
            $table->string('cap_tra', 80)->nullable();
            $table->string('dim_tra', 100)->nullable();

            // Datos Caja Seca
            $table->string('pro_caja', 150)->nullable();
            $table->string('mar_caja', 100)->nullable();
            $table->string('mod_caja', 100)->nullable();
            $table->string('ano_caja', 10)->nullable();
            $table->string('pla_caja', 50)->nullable();
            $table->string('vei_caja', 100)->nullable();
            $table->string('ser_caja', 100)->nullable();
            $table->string('mot_caja', 100)->nullable();
            $table->string('cil_caja', 50)->nullable();
            $table->string('ejes_caja', 30)->nullable();
            $table->string('tras_caja', 50)->nullable();
            $table->string('cap_caja', 80)->nullable();
            $table->string('dim_caja', 100)->nullable();

            // Datos Rampa
            $table->string('pro_ram', 150)->nullable();
            $table->string('mar_ram', 100)->nullable();
            $table->string('mod_ram', 100)->nullable();
            $table->string('ano_ram', 10)->nullable();
            $table->string('pla_ram', 50)->nullable();
            $table->string('vei_ram', 100)->nullable();
            $table->string('ser_ram', 100)->nullable();
            $table->string('mot_ram', 100)->nullable();
            $table->string('cil_ram', 50)->nullable();
            $table->string('ejes_ram', 30)->nullable();
            $table->string('tras_ram', 50)->nullable();
            $table->string('cap_ram', 80)->nullable();
            $table->string('dim_ram', 100)->nullable();

            // Documentación Vehicular (unida aquí)
            $table->string('tarjeta_circulacion_path')->nullable();
            $table->string('factura_path')->nullable();
            $table->string('poliza_seguro_path')->nullable();
            $table->text('doc_notas')->nullable();

            $table->text('notas')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // 2. Inventario Unidad
        Schema::create('transporte_inventarios', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sucursal_id')->nullable()->index();
            $table->foreignId('vehiculo_id')->nullable()->constrained('transporte_vehiculos')->nullOnDelete();
            $table->string('herramienta_equipo', 200);
            $table->string('estado_fisico', 100)->nullable();
            $table->integer('cantidad')->default(1);
            $table->string('marca', 100)->nullable();
            $table->string('modelo', 100)->nullable();
            $table->string('num_serie', 100)->nullable();
            $table->text('notas')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // 3. Accesorios
        Schema::create('transporte_accesorios', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sucursal_id')->nullable()->index();
            $table->foreignId('vehiculo_id')->nullable()->constrained('transporte_vehiculos')->nullOnDelete();
            $table->string('tipo_accesorio', 200);
            $table->string('marca', 100)->nullable();
            $table->string('estado_fisico', 100)->nullable();
            $table->text('notas')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // 4. Bitácora
        Schema::create('transporte_bitacoras', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sucursal_id')->nullable()->index();
            $table->foreignId('vehiculo_id')->nullable()->constrained('transporte_vehiculos')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete(); // Chofer

            // Inicio
            $table->dateTime('fecha_ini_s')->nullable();
            $table->string('kilometraje_ini_s', 50)->nullable();
            $table->string('combustible_ini_s', 50)->nullable();
            $table->string('origen_ini', 200)->nullable();
            $table->string('destino_ini', 200)->nullable();
            $table->string('paradas_ini', 255)->nullable();
            $table->dateTime('fecha_ini_l')->nullable();
            $table->string('kilometraje_ini_l', 50)->nullable();
            $table->string('combustible_ini_l', 50)->nullable();

            // Final
            $table->dateTime('fecha_fin_s')->nullable();
            $table->string('kilometraje_fin_s', 50)->nullable();
            $table->string('combustible_fin_s', 50)->nullable();
            $table->string('origen_fin', 200)->nullable();
            $table->string('destino_fin', 200)->nullable();
            $table->string('paradas_fin', 255)->nullable();
            $table->dateTime('fecha_fin_l')->nullable();
            $table->string('kilometraje_fin_l', 50)->nullable();
            $table->string('combustible_fin_l', 50)->nullable();

            $table->text('notas')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // 5. Mantenimiento de Transporte (sincronizado al calendario)
        Schema::create('transporte_mantenimientos', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sucursal_id')->nullable()->index();
            $table->foreignId('vehiculo_id')->nullable()->constrained('transporte_vehiculos')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('tipo', 100)->nullable(); // Preventivo, Correctivo, etc.
            $table->string('actividad', 255);
            $table->date('fecha_inicio');
            $table->date('fecha_fin')->nullable();
            $table->time('hora_inicio')->nullable();
            $table->time('hora_fin')->nullable();
            $table->decimal('costo', 10, 2)->default(0);
            $table->string('estatus', 30)->default('Programado'); // Programado, Realizado, Cancelado
            $table->text('notas')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // 6. Bitácora Destino
        Schema::create('transporte_bitacora_destinos', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sucursal_id')->nullable()->index();
            $table->foreignId('vehiculo_id')->nullable()->constrained('transporte_vehiculos')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('destino', 255);
            $table->date('fecha')->nullable();
            $table->string('estatus', 50)->default('Pendiente');
            $table->text('notas')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transporte_bitacora_destinos');
        Schema::dropIfExists('transporte_mantenimientos');
        Schema::dropIfExists('transporte_bitacoras');
        Schema::dropIfExists('transporte_accesorios');
        Schema::dropIfExists('transporte_inventarios');
        Schema::dropIfExists('transporte_vehiculos');
    }
};