<?php

namespace App\Http\Controllers;

use App\Models\IntendenciaActividad;
use App\Models\User;
use App\Models\ZonaTrabajo;
use Illuminate\Http\Request;
use Inertia\Inertia;

class IntendenciaController extends Controller
{
    private function sucursalActivaId(): ?int
    {
        return session('sucursal_activa_id') ?? auth()->user()?->sucursal_id;
    }

    public function index(Request $request)
    {
        $sucursalId = $this->sucursalActivaId();

        $actividades = IntendenciaActividad::with(['responsable:id,name', 'zona:id,nombre,tipo_zona'])
            ->when($sucursalId, fn ($q) => $q->where('sucursal_id', $sucursalId))
            ->when($request->categoria, fn ($q, $cat) => $q->where('categoria', $cat))
            ->orderBy('categoria')
            ->orderBy('hora_inicio')
            ->get();

        $usuarios = User::orderBy('name')->get(['id', 'name']);
        $zonas = ZonaTrabajo::when($sucursalId, fn ($q) => $q->where('sucursal_id', $sucursalId))
            ->orderBy('nombre')
            ->get(['id', 'nombre', 'tipo_zona']);

        return Inertia::render('Intendencia/Index', [
            'actividades' => $actividades,
            'usuarios'    => $usuarios,
            'zonas'       => $zonas,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'responsable_id'  => 'nullable|exists:users,id',
            'categoria'       => 'required|in:EMPRESA,CASA,APOYO',
            'lugar'           => 'nullable|string|max:150',
            'zona_trabajo_id' => 'nullable|exists:zonas_trabajo,id',
            'actividad'       => 'required|string|max:255',
            'fecha'           => 'nullable|date',
            'dias_semana'     => 'nullable|array',
            'dias_semana.*'   => 'in:LUN,MAR,MIE,JUE,VIE,SAB',
            'hora_inicio'     => 'nullable',
            'hora_fin'        => 'nullable',
            'herramientas'    => 'nullable|string',
            'observaciones'   => 'nullable|string',
            'prioridad'       => 'required|in:NORMAL,URGENTE',
        ]);

        $data['sucursal_id'] = $this->sucursalActivaId();
        $data['user_id']     = auth()->id();

        IntendenciaActividad::create($data);
        $actividad = IntendenciaActividad::create($data);
        if (method_exists(CalendarioSyncService::class, 'sincronizarIntendencia')) {
            CalendarioSyncService::sincronizarIntendencia($actividad);
        }

        return redirect()->route('intendencia.index')
            ->with('success', 'Actividad de intendencia registrada.');
    }

    public function update(Request $request, IntendenciaActividad $intendencia)
    {
        $data = $request->validate([
            'responsable_id'  => 'nullable|exists:users,id',
            'categoria'       => 'required|in:EMPRESA,CASA,APOYO',
            'lugar'           => 'nullable|string|max:150',
            'zona_trabajo_id' => 'nullable|exists:zonas_trabajo,id',
            'actividad'       => 'required|string|max:255',
            'fecha'           => 'nullable|date',
            'dias_semana'     => 'nullable|array',
            'dias_semana.*'   => 'in:LUN,MAR,MIE,JUE,VIE,SAB',
            'hora_inicio'     => 'nullable',
            'hora_fin'        => 'nullable',
            'herramientas'    => 'nullable|string',
            'observaciones'   => 'nullable|string',
            'prioridad'       => 'required|in:NORMAL,URGENTE',
        ]);

        $intendencia->update($data);
        if (method_exists(CalendarioSyncService::class, 'sincronizarIntendencia')) {
            CalendarioSyncService::sincronizarIntendencia($intendencia->fresh(['responsable', 'zona']));
        }

        return redirect()->route('intendencia.index')
            ->with('success', 'Actividad de intendencia actualizada.');
    }

    public function toggleCompletado(IntendenciaActividad $intendencia)
    {
        $intendencia->update(['completado' => ! $intendencia->completado]);
        if (method_exists(CalendarioSyncService::class, 'sincronizarIntendencia')) {
            CalendarioSyncService::sincronizarIntendencia($intendencia->fresh(['responsable', 'zona']));
        }

        return back()->with('success', 'Estado actualizado.');
    }

    public function destroy(IntendenciaActividad $intendencia)
    {
        if (method_exists(CalendarioSyncService::class, 'eliminarPorOrigen')) {
            CalendarioSyncService::eliminarPorOrigen('intendencia', $intendencia->id);
        }
        $intendencia->delete();

        return redirect()->route('intendencia.index')
            ->with('success', 'Actividad eliminada.');
    }
}