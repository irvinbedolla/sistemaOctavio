<?php

namespace App\Http\Controllers;

use App\Models\ActividadMantenimiento;
use App\Models\Mantenimiento;
use App\Models\User;
use App\Models\ZonaTrabajo;
use App\Services\CalendarioSyncService;
use Illuminate\Http\Request;
use Inertia\Inertia;


class MantenimientoController extends Controller
{
    private function sucursalActivaId(): ?int
    {
        return session('sucursal_activa_id') ?? auth()->user()?->sucursal_id;
    }

    public function index(Request $request)
    {
        $sucursalId = $this->sucursalActivaId();

        $mantenimientos = Mantenimiento::with(['zona', 'actividad', 'solicitante'])
            ->when($sucursalId, fn ($q) => $q->where('sucursal_id', $sucursalId))
            ->when($request->buscar, function ($q, $buscar) {
                $q->where(function ($sub) use ($buscar) {
                    $sub->where('titulo', 'like', "%{$buscar}%")
                        ->orWhere('especificar', 'like', "%{$buscar}%")
                        ->orWhere('autorizo', 'like', "%{$buscar}%")
                        ->orWhere('estado', 'like', "%{$buscar}%");
                });
            })
            ->latest('fecha_inicio')
            ->get();

        $zonas = ZonaTrabajo::when($sucursalId, fn ($q) => $q->where('sucursal_id', $sucursalId))
            ->orderBy('nombre')
            ->get();

        $actividades = ActividadMantenimiento::when($sucursalId, fn ($q) => $q->where('sucursal_id', $sucursalId))
            ->orderBy('nombre')
            ->get();

        $empleados = User::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Mantenimiento/Index', [
            'mantenimientos' => $mantenimientos,
            'zonas'          => $zonas,
            'actividades'    => $actividades,
            'empleados'      => $empleados,
        ]);
    }

    public function create()
    {
        $sucursalId  = $this->sucursalActivaId();
        $zonas       = ZonaTrabajo::when($sucursalId, fn ($q) => $q->where('sucursal_id', $sucursalId))->orderBy('nombre')->get();
        $actividades = ActividadMantenimiento::when($sucursalId, fn ($q) => $q->where('sucursal_id', $sucursalId))->orderBy('nombre')->get();
        $empleados   = User::orderBy('name')->get();

        return inertia::render('mantenimiento.create', compact('zonas', 'actividades', 'empleados'));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'titulo'          => 'nullable|string|max:255',
            'empleado_id'     => 'nullable|integer',
            'realizo'         => 'nullable|string|max:255',
            'zona_trabajo_id' => 'nullable|exists:zonas_trabajo,id',
            'actividad_id'    => 'nullable|exists:actividades_mantenimiento,id',
            'especificar'     => 'nullable|string',
            'diagnostico'     => 'nullable|string',
            'fecha_inicio'    => 'nullable|date',
            'hora_inicio'     => 'nullable',
            'fecha_fin'       => 'nullable|date',
            'hora_fin'        => 'nullable',
            'autorizo'        => 'nullable|string|max:255',
            'superviso'       => 'nullable|string|max:255',
            'estado'          => 'required|in:NORMAL,URGENTE,PENDIENTE,EN PROCESO,EJECUTADO,PROGRAMADO',
            'revisado'        => 'nullable|string|max:255',
            'material'        => 'nullable|string',
            'nota'            => 'nullable|string',
        ]);

        $data['sucursal_id'] = $this->sucursalActivaId();
        $data['user_id']     = auth()->id();

        $mantenimiento = Mantenimiento::create($data);

        if (method_exists(CalendarioSyncService::class, 'sincronizarMantenimiento')) {
            CalendarioSyncService::sincronizarMantenimiento($mantenimiento);
        }

        return redirect()->route('mantenimiento.index')
            ->with('success', 'Mantenimiento registrado correctamente.');
    }

    public function edit(Mantenimiento $mantenimiento)
    {
        $sucursalId  = $this->sucursalActivaId();
        $zonas       = ZonaTrabajo::when($sucursalId, fn ($q) => $q->where('sucursal_id', $sucursalId))->orderBy('nombre')->get();
        $actividades = ActividadMantenimiento::when($sucursalId, fn ($q) => $q->where('sucursal_id', $sucursalId))->orderBy('nombre')->get();
        $empleados   = User::orderBy('name')->get();

        return inertia::render('mantenimiento.edit', compact('mantenimiento', 'zonas', 'actividades', 'empleados'));
    }

    public function update(Request $request, Mantenimiento $mantenimiento)
    {
        $data = $request->validate([
            'titulo'          => 'nullable|string|max:255',
            'empleado_id'     => 'nullable|integer',
            'realizo'         => 'nullable|string|max:255',
            'zona_trabajo_id' => 'nullable|exists:zonas_trabajo,id',
            'actividad_id'    => 'nullable|exists:actividades_mantenimiento,id',
            'especificar'     => 'nullable|string',
            'diagnostico'     => 'nullable|string',
            'fecha_inicio'    => 'nullable|date',
            'hora_inicio'     => 'nullable',
            'fecha_fin'       => 'nullable|date',
            'hora_fin'        => 'nullable',
            'autorizo'        => 'nullable|string|max:255',
            'superviso'       => 'nullable|string|max:255',
            'estado'          => 'required|in:NORMAL,URGENTE,PENDIENTE,EN PROCESO,EJECUTADO,PROGRAMADO',
            'revisado'        => 'nullable|string|max:255',
            'material'        => 'nullable|string',
            'nota'            => 'nullable|string',
        ]);

        $mantenimiento->update($data);

        if (method_exists(CalendarioSyncService::class, 'sincronizarMantenimiento')) {
            CalendarioSyncService::sincronizarMantenimiento($mantenimiento);
        }

        return redirect()->route('mantenimiento.index')
            ->with('success', 'Mantenimiento actualizado correctamente.');
    }

    public function destroy(Mantenimiento $mantenimiento)
    {
        if (method_exists(CalendarioSyncService::class, 'eliminarPorOrigen')) {
            CalendarioSyncService::eliminarPorOrigen('mantenimiento', $mantenimiento->id);
        }

        $mantenimiento->delete();

        return redirect()->route('mantenimiento.index')
            ->with('success', 'Mantenimiento eliminado.');
    }

    public function toggleValidar(Mantenimiento $mantenimiento)
    {
        $mantenimiento->update(['validado' => ! $mantenimiento->validado]);

        return back()->with('success', 'Estado de validación actualizado.');
    }

    public function storeActividad(Request $request)
    {
        $data = $request->validate([
            'nombre' => 'required|string|max:255',
        ]);
        $data['sucursal_id'] = $this->sucursalActivaId();

        $actividad = ActividadMantenimiento::create($data);

        return response()->json($actividad, 201);
    }

    public function destroyActividad(ActividadMantenimiento $actividad)
    {
        $actividad->delete();

        return response()->json(['ok' => true]);
    }
}