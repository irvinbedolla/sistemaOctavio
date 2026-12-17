<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('departamentos')) {
            Schema::create('departamentos', function (Blueprint $table) {
                $table->id();
                $table->string('nombre', 100)->unique();
                $table->string('color', 20)->default('#0277bd');
                $table->boolean('activo')->default(true);
                $table->timestamps();
            });

            // Registros base para el calendario y los módulos automáticos
            DB::table('departamentos')->insert([
                ['nombre' => 'Administración', 'color' => '#4b5563', 'activo' => true, 'created_at' => now(), 'updated_at' => now()],
                ['nombre' => 'Compras',        'color' => '#d97706', 'activo' => true, 'created_at' => now(), 'updated_at' => now()],
                ['nombre' => 'Contabilidad',   'color' => '#0f766e', 'activo' => true, 'created_at' => now(), 'updated_at' => now()],
                ['nombre' => 'Logística',      'color' => '#0284c7', 'activo' => true, 'created_at' => now(), 'updated_at' => now()],
                ['nombre' => 'Recursos Humanos', 'color' => '#be185d', 'activo' => true, 'created_at' => now(), 'updated_at' => now()],
                ['nombre' => 'Rentas',         'color' => '#1d4ed8', 'activo' => true, 'created_at' => now(), 'updated_at' => now()],
                ['nombre' => 'Ventas',         'color' => '#15803d', 'activo' => true, 'created_at' => now(), 'updated_at' => now()],
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('departamentos');
    }
};