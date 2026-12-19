<?php

namespace App\Http\Controllers;

use App\Models\Articulo;
use App\Models\Cliente;
use App\Models\OrdenServicio;
use App\Models\OrdenServicioDetalle;
use App\Models\OverHold;
use App\Models\User;
use App\Services\CalendarioSyncService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ServicioController extends Controller
{
    public function index(Request $request)
    {
        $ordenes = OrdenServicio::with([
            'cliente:id,nombre',
            'usuarioAsignado:id,name',
            'detalles.articulo:id,nombre',
        ])->latest('id')->get();

        return Inertia::render('Servicios/Index', [
            'ordenes'   => $ordenes,
            'overHolds' => OverHold::with('tecnicoEncargado:id,name')->latest('id')->get(),
            'clientes'  => Cliente::select('id', 'nombre')->orderBy('nombre')->get(),
            'usuarios'  => User::select('id', 'name')->orderBy('name')->get(),
            'articulos' => Articulo::select('id', 'nombre')->orderBy('nombre')->get(),
            'esAdmin'   => true,
        ]);
    }

    public function storeOrden(Request $request)
    {
        $data = $request->validate([
            'cliente_id'  => 'nullable|exists:clientes,id',
            'user_id'     => 'required|exists:users,id',
            'evento'      => 'nullable|string|max:255',
            'fecha'       => 'required|date',
            'hora_inicio' => 'nullable|date_format:H:i',
            'estatus'     => 'required|string|max:30',
        ]);

        DB::transaction(function () use ($data, $request) {
            $ultimo = OrdenServicio::withTrashed()->max('id') ?? 0;
            $data['folio'] = 'OS-' . str_pad($ultimo + 1, 5, '0', STR_PAD_LEFT);
            $data['sucursal_id'] = session('sucursal_activa_id') ?? $request->user()?->sucursal_id;

            $orden = OrdenServicio::create($data);
            CalendarioSyncService::sincronizarOrdenServicio($orden);
        });

        return back()->with('success', 'Orden de servicio creada y agendada en el calendario.');
    }

    public function updateOrden(Request $request, OrdenServicio $orden)
    {
        $data = $request->validate([
            'cliente_id'  => 'nullable|exists:clientes,id',
            'user_id'     => 'required|exists:users,id',
            'evento'      => 'nullable|string|max:255',
            'fecha'       => 'required|date',
            'hora_inicio' => 'nullable|date_format:H:i',
            'estatus'     => 'required|string|max:30',
        ]);

        DB::transaction(function () use ($orden, $data) {
            $orden->update($data);
            CalendarioSyncService::sincronizarOrdenServicio($orden->fresh());
        });

        return back()->with('success', 'Orden de servicio actualizada en el calendario.');
    }

    public function destroyOrden(OrdenServicio $orden)
    {
        DB::transaction(function () use ($orden) {
            CalendarioSyncService::eliminarOrdenServicio($orden);
            $orden->delete();
        });

        return back()->with('success', 'Orden de servicio y evento eliminados.');
    }

    // --- DETALLE DE EQUIPOS ---
    public function storeDetalle(Request $request, OrdenServicio $orden)
    {
        $data = $request->validate([
            'articulo_id'  => 'nullable|exists:articulos,id',
            'equipo_texto' => 'nullable|string|max:255',
            'cantidad'     => 'required|integer|min:1',
            'falla'        => 'nullable|string',
            'diagnostico'  => 'nullable|string',
            'refacciones'  => 'nullable|numeric|min:0',
            'mano_obra'    => 'nullable|numeric|min:0',
        ]);

        $refacciones = (float) ($data['refacciones'] ?? 0);
        $manoObra = (float) ($data['mano_obra'] ?? 0);

        $orden->detalles()->create([
            ...$data,
            'refacciones' => $refacciones,
            'mano_obra'   => $manoObra,
            'total'       => $refacciones + $manoObra,
        ]);

        $orden->recalcularTotales();

        return back()->with('success', 'Equipo agregado a la orden.');
    }

    public function destroyDetalle(OrdenServicio $orden, OrdenServicioDetalle $detalle)
    {
        $detalle->delete();
        $orden->recalcularTotales();

        return back()->with('success', 'Equipo eliminado de la orden.');
    }

    // --- OVER HOLD ---
    public function storeOverHold(Request $request)
    {
        $data = $request->validate([
            'equipo'               => 'required|string',
            'tecnico_encargado_id' => 'nullable|exists:users,id',
            'fecha_actividad'      => 'required|date',
            'tecnicos_asignados'   => 'nullable|string|max:255',
            'observaciones'        => 'nullable|string',
            'estatus'              => 'required|string|max:30',
        ]);

        $data['sucursal_id'] = session('sucursal_activa_id') ?? $request->user()?->sucursal_id;

        OverHold::create($data);

        return back()->with('success', 'Registro Over Hold creado.');
    }

    public function updateOverHold(Request $request, OverHold $overHold)
    {
        $data = $request->validate([
            'equipo'               => 'required|string',
            'tecnico_encargado_id' => 'nullable|exists:users,id',
            'fecha_actividad'      => 'required|date',
            'tecnicos_asignados'   => 'nullable|string|max:255',
            'observaciones'        => 'nullable|string',
            'estatus'              => 'required|string|max:30',
        ]);

        $overHold->update($data);

        return back()->with('success', 'Registro Over Hold actualizado.');
    }

    public function destroyOverHold(OverHold $overHold)
    {
        $overHold->delete();

        return back()->with('success', 'Registro Over Hold eliminado.');
    }
}