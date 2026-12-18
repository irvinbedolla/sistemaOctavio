<?php

namespace Tests\Feature;

use App\Models\CalendarioEvento;
use App\Models\LogisticaDiagrama;
use App\Models\Scouting;
use App\Models\User;
use App\Services\CalendarioSyncService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class LogisticaYCalendarioTest extends TestCase
{
    use RefreshDatabase; // Revierte los cambios al terminar cada test

    public function test_scouting_sincroniza_y_elimina_eventos_en_calendario(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        Schema::disableForeignKeyConstraints();

        $empresaId = 1;
        if (Schema::hasTable('empresas')) {
            $empresaId = DB::table('empresas')->insertGetId([
                'nombre'     => 'Empresa Prueba',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Si existe la tabla sucursales, crear una de prueba con su empresa_id obligatorio
        $sucursalId = null;
        if (Schema::hasTable('sucursales')) {
            $sucursalId = DB::table('sucursales')->insertGetId([
                'empresa_id' => $empresaId,
                'nombre'     => 'Sucursal Prueba',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Asegurar que exista el departamento Logística en la BD de pruebas
        if (Schema::hasTable('departamentos')) {
            DB::table('departamentos')->insertOrIgnore([
                'nombre'     => 'Logística',
                'color'      => '#0284c7',
                'activo'     => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $scouting = Scouting::create([
            'sucursal_id'       => $sucursalId,
            'folio'             => 'SCT-TEST-999',
            'fecha'             => '2026-12-20',
            'evento'            => 'Evento de Prueba Automatizada',
            'fecha_montaje'     => '2026-12-20',
            'hora_montaje'      => '08:00',
            'fecha_montaje_fin' => '2026-12-20',
            'hora_montaje_fin'  => '18:00',
            'fecha_evento'      => '2026-12-21',
            'hora_evento'       => '10:00',
            'fecha_evento_fin'  => '2026-12-21',
            'hora_evento_fin'   => '20:00',
            'estatus'           => 'programado',
        ]);

        CalendarioSyncService::sincronizarScouting($scouting);

        $this->assertDatabaseHas('calendario_eventos', [
            'origen_tipo' => 'scouting',
            'origen_id'   => $scouting->id,
        ]);

        CalendarioSyncService::eliminarScouting($scouting);

        $this->assertDatabaseMissing('calendario_eventos', [
            'origen_tipo' => 'scouting',
            'origen_id'   => $scouting->id,
        ]);

        Schema::enableForeignKeyConstraints();
    }

    public function test_diagrama_logistica_responde_correctamente(): void
    {
        $user = User::factory()->create();
        $response = $this->actingAs($user)->get(route('logistica.diagrama.index'));
        $response->assertStatus(200);
    }

    public function test_calendario_responde_correctamente(): void
    {
        $user = User::factory()->create();
        $response = $this->actingAs($user)->get(route('dashboard'));
        $response->assertStatus(200);
    }

    
}