<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('articulos', function (Blueprint $table) {
            $table->id();

            // Tipo de artículo (general, pantalla, audio, video, estructura, iluminacion, motores, cctv)
            $table->string('tipo_articulo', 40)->default('general')->index();

            // Clasificación (Catálogos)
            $table->foreignId('area_id')->nullable()->constrained('areas')->nullOnDelete();
            $table->foreignId('familia_id')->nullable()->constrained('familias')->nullOnDelete();
            $table->foreignId('subfamilia_id')->nullable()->constrained('subfamilias')->nullOnDelete();

            // Identificación
            $table->string('nombre');
            $table->string('marca')->nullable();
            $table->string('modelo')->nullable();
            $table->string('imagen_path')->nullable();

            // Almacenaje y Existencia
            $table->foreignId('unidad_metrica_id')->nullable()->constrained('unidades_metricas')->nullOnDelete();
            $table->foreignId('almacen_id')->nullable()->constrained('almacenes')->nullOnDelete();
            $table->foreignId('ubicacion_id')->nullable()->constrained('ubicaciones')->nullOnDelete();
            $table->decimal('existencia', 12, 2)->default(0);

            // Moneda y Precios
            $table->enum('tipo_moneda', ['MXN', 'USD'])->default('MXN');
            $table->decimal('precio_compra', 12, 2)->default(0);
            $table->decimal('precio_venta', 12, 2)->default(0);
            $table->decimal('precio_1', 12, 2)->default(0);
            $table->decimal('precio_2', 12, 2)->default(0);
            $table->decimal('precio_3', 12, 2)->default(0);
            $table->decimal('precio_4', 12, 2)->default(0);
            $table->decimal('precio_5', 12, 2)->default(0);

            // Proveedores (1, 2 y 3)
            $table->foreignId('proveedor_1_id')->nullable()->constrained('proveedores')->nullOnDelete();
            $table->foreignId('proveedor_2_id')->nullable()->constrained('proveedores')->nullOnDelete();
            $table->foreignId('proveedor_3_id')->nullable()->constrained('proveedores')->nullOnDelete();

            // Especificaciones técnicas dinámicas para Pantalla, Audio, Video, Estructura, Iluminación, Motores, CCTV
            $table->json('especificaciones')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('articulos');
    }
};