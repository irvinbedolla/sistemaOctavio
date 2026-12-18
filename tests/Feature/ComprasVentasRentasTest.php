<?php

namespace Tests\Feature;

use App\Models\Compra;
use App\Models\Renta;
use App\Models\User;
use App\Models\Venta;
use App\Services\CalendarioSyncService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ComprasVentasRentasTest extends TestCase
{
    use RefreshDatabase;

    private function asegurarProveedor(int $id = 1): int
    {
        if (Schema::hasTable('proveedores') && !DB::table('proveedores')->where('id', $id)->exists()) {
            DB::table('proveedores')->insert([
                'id'               => $id,
                'razon_social'     => 'Proveedor Test SA de CV',
                'nombre_comercial' => 'Proveedor Test',
                'tipo_proveedor'   => 'Nacional',
                'area_id'          => null,
                'comprador_id'     => null,
                'sucursal_id'      => null,
                'created_at'       => now(),
                'updated_at'       => now(),
            ]);
        }

        return $id;
    }

    private function asegurarCliente(int $id = 1): int
    {
        if (Schema::hasTable('clientes') && !DB::table('clientes')->where('id', $id)->exists()) {
            DB::table('clientes')->insert([
                'id'               => $id,
                'nombre'           => 'Cliente Test',
                'nombre_comercial' => 'Cliente Test',
                'sucursal_id'      => null,
                'vendedor_id'      => null,
                'activo'           => true,
                'created_at'       => now(),
                'updated_at'       => now(),
            ]);
        }

        return $id;
    }

    public function test_pantallas_principales_responden_correctamente(): void
    {
        $user = $this->crearUsuarioConSucursal(1);

        $this->actingAs($user)
            ->withSession(['sucursal_activa_id' => 1])
            ->get(route('compras.nacionales.index'))
            ->assertOk();

        $this->actingAs($user)
            ->withSession(['sucursal_activa_id' => 1])
            ->get(route('compras.internacionales.index'))
            ->assertOk();

        $this->actingAs($user)
            ->withSession(['sucursal_activa_id' => 1])
            ->get(route('rentas.index'))
            ->assertOk();

        $this->actingAs($user)
            ->withSession(['sucursal_activa_id' => 1])
            ->get(route('ventas.index'))
            ->assertOk();
    }

    public function test_compra_sincroniza_y_elimina_en_calendario_por_sucursal(): void
    {
        $user = $this->crearUsuarioConSucursal(2);
        $this->actingAs($user)->withSession(['sucursal_activa_id' => 2]);
        $proveedorId = $this->asegurarProveedor(1);

        $compra = Compra::create([
            'sucursal_id'  => 2,
            'user_id'      => $user->id,
            'tipo'         => 'nacional',
            'folio'        => 'CN-TEST-001',
            'fecha'        => '2026-12-17',
            'proveedor_id' => 1,
            'subtotal_1'   => 1000,
            'importe'      => 1000,
            'iva'          => 160,
            'total'        => 1160,
            'estatus'      => 'pendiente',
        ]);

        CalendarioSyncService::sincronizarCompra($compra, 'nacional');

        $this->assertDatabaseHas('calendario_eventos', [
            'origen_tipo' => 'compra',
            'origen_id'   => $compra->id,
            'sucursal_id' => 2,
        ]);

        CalendarioSyncService::eliminarPorOrigen('compra', $compra->id, $compra->folio);

        $this->assertDatabaseMissing('calendario_eventos', [
            'origen_tipo' => 'compra',
            'origen_id'   => $compra->id,
        ]);
    }

    public function test_renta_sincroniza_y_elimina_en_calendario_por_sucursal(): void
    {
        $user = $this->crearUsuarioConSucursal(2);
        $this->actingAs($user)->withSession(['sucursal_activa_id' => 2]);
        $clienteId = $this->asegurarCliente(1);

        $renta = Renta::create([
            'sucursal_id' => 2,
            'user_id'     => $user->id,
            'folio'       => 'COT-TEST-001',
            'fecha'       => '2026-12-17',
            'cliente_id'  => 1,
            'moneda'      => 'MXN',
            'subtotal'    => 2000,
            'descuento'   => 0,
            'importe'     => 2000,
            'iva'         => 320,
            'total'       => 2320,
            'estatus'     => 'cotizacion',
        ]);

        CalendarioSyncService::sincronizarRenta($renta);

        $this->assertDatabaseHas('calendario_eventos', [
            'origen_tipo' => 'renta',
            'origen_id'   => $renta->id,
            'sucursal_id' => 2,
        ]);

        CalendarioSyncService::eliminarPorOrigen('renta', $renta->id, $renta->folio);

        $this->assertDatabaseMissing('calendario_eventos', [
            'origen_tipo' => 'renta',
            'origen_id'   => $renta->id,
        ]);
    }

    public function test_venta_guarda_sucursal_y_limpia_calendario(): void
    {
        $user = $this->crearUsuarioConSucursal(2);
        $this->actingAs($user)->withSession(['sucursal_activa_id' => 2]);
        $clienteId = $this->asegurarCliente(1);

        $venta = Venta::create([
            'sucursal_id' => 2,
            'user_id'     => $user->id,
            'folio'       => 'CVT-TEST-001',
            'fecha'       => '2026-12-17',
            'cliente_id'  => 1,
            'moneda'      => 'MXN',
            'subtotal'    => 500,
            'descuento'   => 0,
            'importe'     => 500,
            'iva'         => 80,
            'total'       => 580,
            'estatus'     => 'cotizacion',
        ]);

        $this->assertDatabaseHas('ventas', [
            'id'          => $venta->id,
            'sucursal_id' => 2,
            'folio'       => 'CVT-TEST-001',
        ]);

        if (method_exists(CalendarioSyncService::class, 'sincronizarVenta')) {
            CalendarioSyncService::sincronizarVenta($venta);

            $this->assertDatabaseHas('calendario_eventos', [
                'origen_tipo' => 'venta',
                'origen_id'   => $venta->id,
                'sucursal_id' => 2,
            ]);

            CalendarioSyncService::eliminarPorOrigen('venta', $venta->id, $venta->folio);

            $this->assertDatabaseMissing('calendario_eventos', [
                'origen_tipo' => 'venta',
                'origen_id'   => $venta->id,
            ]);
        }
    }
}