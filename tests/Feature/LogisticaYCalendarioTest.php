<?php

namespace Tests\Feature;

use App\Models\CalendarioEvento;
use App\Models\LogisticaDiagrama;
use App\Models\Scouting;
use App\Models\User;
use App\Services\CalendarioSyncService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class LogisticaYCalendarioTest extends TestCase
{
    use DatabaseTransactions; // Revierte los cambios al terminar cada test

    public function test_scouting_sincroniza_y_elimina_eventos_en_calendario(): void
    {
        $user = User::first();
        $this->actingAs($user);

        $scouting = Scouting::create([
            'sucursal_id'       => $user->sucursal_id ?? 1,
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

        // Verifica que se crearon los eventos en calendario_eventos
        $this->assertDatabaseHas('calendario_eventos', [
            'origen_tipo' => 'scouting',
            'origen_id'   => $scouting->id,
        ]);

        // Verifica que al eliminar el scouting se limpian sus eventos
        CalendarioSyncService::eliminarScouting($scouting);

        $this->assertDatabaseMissing('calendario_eventos', [
            'origen_tipo' => 'scouting',
            'origen_id'   => $scouting->id,
        ]);
    }

    public function test_diagrama_logistica_responde_correctamente(): void
    {
        $user = User::first();
        $response = $this->actingAs($user)->get(route('logistica.diagrama.index'));
        $response->assertStatus(200);
    }

    public function test_calendario_responde_correctamente(): void
    {
        $user = User::first();
        $response = $this->actingAs($user)->get(route('dashboard'));
        $response->assertStatus(200);
    }
}