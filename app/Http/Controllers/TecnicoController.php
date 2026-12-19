<?php

namespace App\Http\Controllers;

use App\Models\TecnicoCategoria;
use App\Models\TecnicoEventoAsignacion;
use App\Models\TecnicoEventoRevision;
use App\Models\User;
use App\Services\CalendarioSyncService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class TecnicoController extends Controller
{
    public function index()
    {
        $eventosDisponibles = collect();
        if (Schema::hasTable('rentas')) {
            $cols = Schema::getColumnListing('rentas');
            $select = ['id'];
            if (in_array('folio', $cols)) $select[] = 'folio';
            if (in_array('evento', $cols)) $select[] = 'evento';
            if (in_array('fecha_inicio', $cols)) $select[] = 'fecha_inicio';
            if (in_array('fecha_fin', $cols)) $select[] = 'fecha_fin';

            if (count($select) > 1) {
                $eventosDisponibles = DB::table('rentas')
                    ->select($select)
                    ->orderByDesc('id')
                    ->limit(100)
                    ->get();
            }
        }

        return Inertia::render('Tecnicos/Index', [
            'categorias' => TecnicoCategoria::orderBy('nombre')->get(),
            'asignaciones' => TecnicoEventoAsignacion::with([
                'tecnico:id,name',
                'categoria:id,nombre,comision',
                'revisiones.revisor:id,name',
            ])->latest('id')->get(),
            'usuarios' => User::select('id', 'name')->orderBy('name')->get(),
            'eventosDisponibles' => $eventosDisponibles,
        ]);
    }

    // --- 1. CATEGORÍAS ---
    public function storeCategoria(Request $request)
    {
        $data = $request->validate([
            'nombre'   => 'required|string|max:150',
            'comision' => 'required|numeric|min:0',
            'activo'   => 'boolean',
        ]);

        $data['sucursal_id'] = session('sucursal_activa_id') ?? $request->user()?->sucursal_id;
        $data['activo'] = $data['activo'] ?? true;

        TecnicoCategoria::create($data);

        return back()->with('success', 'Categoría de técnico creada.');
    }

    public function updateCategoria(Request $request, TecnicoCategoria $categoria)
    {
        $data = $request->validate([
            'nombre'   => 'required|string|max:150',
            'comision' => 'required|numeric|min:0',
            'activo'   => 'boolean',
        ]);

        $categoria->update($data);

        return back()->with('success', 'Categoría actualizada.');
    }

    public function destroyCategoria(TecnicoCategoria $categoria)
    {
        $categoria->delete();

        return back()->with('success', 'Categoría eliminada.');
    }

    // --- 2. ASIGNACIÓN DE EVENTOS ---
    public function storeAsignacion(Request $request)
    {
        $data = $request->validate([
            'contrato'             => 'nullable|string|max:60',
            'evento'               => 'required|string|max:255',
            'fecha_inicio'         => 'required|date',
            'fecha_fin'            => 'nullable|date|after_or_equal:fecha_inicio',
            'hora_inicio'          => 'nullable|date_format:H:i',
            'hora_fin'             => 'nullable|date_format:H:i',
            'user_id'              => 'required|exists:users,id',
            'tecnico_categoria_id' => 'required|exists:tecnico_categorias,id',
            'actividad'            => 'nullable|string|max:255',
            'comision'             => 'nullable|numeric|min:0',
            'revisor_ids'          => 'nullable|array',
            'revisor_ids.*'        => 'exists:users,id',
        ]);

        DB::transaction(function () use ($data, $request) {
            $categoria = TecnicoCategoria::findOrFail($data['tecnico_categoria_id']);
            $comisionFinal = isset($data['comision']) && $data['comision'] !== ''
                ? $data['comision']
                : $categoria->comision;

            $asignacion = TecnicoEventoAsignacion::create([
                'sucursal_id'          => session('sucursal_activa_id') ?? $request->user()?->sucursal_id,
                'contrato'             => $data['contrato'] ?? null,
                'evento'               => $data['evento'],
                'fecha_inicio'         => $data['fecha_inicio'],
                'fecha_fin'            => $data['fecha_fin'] ?? $data['fecha_inicio'],
                'hora_inicio'          => $data['hora_inicio'] ?? '09:00',
                'hora_fin'             => $data['hora_fin'] ?? '18:00',
                'user_id'              => $data['user_id'],
                'tecnico_categoria_id' => $categoria->id,
                'actividad'            => $data['actividad'] ?? null,
                'comision'             => $comisionFinal,
                'estatus_pago'         => 'Pendiente',
            ]);

            foreach (array_unique($data['revisor_ids'] ?? []) as $revisorId) {
                $asignacion->revisiones()->create([
                    'user_id' => $revisorId,
                    'estatus' => 'Pendiente',
                ]);
            }

            CalendarioSyncService::sincronizarTecnicoEvento($asignacion->fresh(['tecnico', 'categoria']));
        });

        return back()->with('success', 'Evento asignado al técnico y agendado en el calendario.');
    }

    public function updateAsignacion(Request $request, TecnicoEventoAsignacion $asignacion)
    {
        $data = $request->validate([
            'contrato'             => 'nullable|string|max:60',
            'evento'               => 'required|string|max:255',
            'fecha_inicio'         => 'required|date',
            'fecha_fin'            => 'nullable|date|after_or_equal:fecha_inicio',
            'hora_inicio'          => 'nullable|date_format:H:i',
            'hora_fin'             => 'nullable|date_format:H:i',
            'user_id'              => 'required|exists:users,id',
            'tecnico_categoria_id' => 'required|exists:tecnico_categorias,id',
            'actividad'            => 'nullable|string|max:255',
            'comision'             => 'nullable|numeric|min:0',
            'revisor_ids'          => 'nullable|array',
            'revisor_ids.*'        => 'exists:users,id',
        ]);

        DB::transaction(function () use ($asignacion, $data) {
            $categoria = TecnicoCategoria::findOrFail($data['tecnico_categoria_id']);
            $comisionFinal = isset($data['comision']) && $data['comision'] !== ''
                ? $data['comision']
                : $categoria->comision;

            $asignacion->update([
                'contrato'             => $data['contrato'] ?? null,
                'evento'               => $data['evento'],
                'fecha_inicio'         => $data['fecha_inicio'],
                'fecha_fin'            => $data['fecha_fin'] ?? $data['fecha_inicio'],
                'hora_inicio'          => $data['hora_inicio'] ?? '09:00',
                'hora_fin'             => $data['hora_fin'] ?? '18:00',
                'user_id'              => $data['user_id'],
                'tecnico_categoria_id' => $categoria->id,
                'actividad'            => $data['actividad'] ?? null,
                'comision'             => $comisionFinal,
            ]);

            $nuevosIds = array_values(array_unique($data['revisor_ids'] ?? []));
            $asignacion->revisiones()->whereNotIn('user_id', $nuevosIds)->delete();

            foreach ($nuevosIds as $revisorId) {
                $asignacion->revisiones()->firstOrCreate(
                    ['user_id' => $revisorId],
                    ['estatus' => 'Pendiente']
                );
            }

            $asignacion->recalcularEstatusPago();
            CalendarioSyncService::sincronizarTecnicoEvento($asignacion->fresh(['tecnico', 'categoria']));
        });

        return back()->with('success', 'Asignación actualizada y sincronizada en el calendario.');
    }

    public function destroyAsignacion(TecnicoEventoAsignacion $asignacion)
    {
        DB::transaction(function () use ($asignacion) {
            CalendarioSyncService::eliminarTecnicoEvento($asignacion);
            $asignacion->delete();
        });

        return back()->with('success', 'Asignación y evento en calendario eliminados.');
    }

    // --- 3. REVISIÓN DE TÉCNICOS ---
    public function resolverRevision(Request $request, TecnicoEventoRevision $revision)
    {
        $data = $request->validate([
            'estatus'     => 'required|in:Pendiente,Aprobado,Cancelado',
            'comentarios' => 'nullable|string|max:500',
        ]);

        $revision->update([
            'estatus'     => $data['estatus'],
            'comentarios' => $data['comentarios'] ?? $revision->comentarios,
            'revisado_at' => $data['estatus'] === 'Pendiente' ? null : now(),
        ]);

        $revision->asignacion->recalcularEstatusPago();
        CalendarioSyncService::sincronizarTecnicoEvento($revision->asignacion->fresh(['tecnico', 'categoria']));

        return back()->with('success', "Revisión marcada como {$data['estatus']}.");
    }
}