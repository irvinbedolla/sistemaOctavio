<?php

namespace App\Http\Controllers;

use App\Models\LogisticaDiagrama;
use App\Models\Scouting;
use App\Services\CalendarioSyncService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use App\Models\User;


class LogisticaDiagramaController extends Controller
{
    public function index(Request $request)
    {
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        // 1. Catálogo de Áreas
        $areasMap = collect();
        $areasList = [];
        if (Schema::hasTable('areas')) {
            $areasRaw = DB::table('areas')->orderBy('nombre')->get();
            $areasMap = $areasRaw->keyBy('id');
            $areasList = $areasRaw->map(fn ($a) => [
                'id'     => $a->id,
                'nombre' => $a->nombre,
            ])->values();
        }

        // 2. Listado de Scoutings programados (para seleccionar cuál cargar en el Gantt)
        $scoutingsQuery = Scouting::with('cliente')->orderByDesc('id');
        if ($sucursalActivaId && Schema::hasColumn('scoutings', 'sucursal_id')) {
            $scoutingsQuery->where('sucursal_id', $sucursalActivaId);
        }

        $scoutings = $scoutingsQuery->get()->map(function (Scouting $s) {
            return [
                'id'             => $s->id,
                'folio'          => $s->folio,
                'evento'         => $s->evento,
                'venue_nombre'   => $s->venue_nombre ?: '-',
                'cliente_nombre' => $s->cliente?->nombre_comercial
                    ?: ($s->cliente?->razon_social ?? $s->cliente?->nombre ?? 'Sin cliente'),
                'fecha_evento'   => $s->fecha_evento?->format('Y-m-d') ?? $s->fecha?->format('Y-m-d') ?? '',
                'estatus'        => $s->estatus,
                'tiene_diagrama' => LogisticaDiagrama::where('scouting_id', $s->id)->exists(),
            ];
        })->values();

        // 3. Scouting seleccionado (si viene en URL ?scouting_id=...)
        $scoutingId = $request->input('scouting_id');
        $scoutingSeleccionado = $scoutingId ? $scoutings->firstWhere('id', (int) $scoutingId) : null;

        // 4. Tareas del Gantt para el scouting seleccionado
        $actividades = [];
        if ($scoutingSeleccionado) {
            $items = LogisticaDiagrama::where('scouting_id', $scoutingSeleccionado['id'])
                ->orderBy('fecha_inicio')
                ->orderBy('hora_inicio')
                ->get();

            // Si es la primera vez que se abre este scouting y no tiene tareas, generarlas automáticamente
            if ($items->isEmpty()) {
                $scoutingModel = Scouting::with('asignaciones')->find($scoutingSeleccionado['id']);
                if ($scoutingModel) {
                    $this->crearTareasDesdeScouting($scoutingModel);
                    $items = LogisticaDiagrama::where('scouting_id', $scoutingSeleccionado['id'])
                        ->orderBy('fecha_inicio')
                        ->orderBy('hora_inicio')
                        ->get();
                }
            }

            $actividades = $items->map(function (LogisticaDiagrama $item) use ($areasMap) {
                return [
                    'id'           => $item->id,
                    'scouting_id'  => $item->scouting_id,
                    'area_id'      => $item->area_id ?? '',
                    'area_nombre'  => $areasMap->get($item->area_id)->nombre ?? 'General',
                    'empresa'      => $item->empresa ?? '',
                    'responsable'  => $item->responsable ?? '',
                    'titulo'       => $item->titulo,
                    'fecha_inicio' => $item->fecha_inicio->format('Y-m-d'),
                    'fecha_fin'    => $item->fecha_fin->format('Y-m-d'),
                    'hora_inicio'  => substr((string) $item->hora_inicio, 0, 5),
                    'hora_fin'     => substr((string) $item->hora_fin, 0, 5),
                    'color'        => $item->color ?: '#0284c7',
                    'notas'        => $item->notas ?? '',
                ];
            })->values();
        }

        // Catálogo de usuarios con rol Técnico (misma lógica que ScoutingController)
        $tecnicos = collect();

        if (Schema::hasTable('roles')) {
            $colNombreRol = Schema::hasColumn('roles', 'nombre')
                ? 'nombre'
                : (Schema::hasColumn('roles', 'name') ? 'name' : null);

            if ($colNombreRol) {
                $rolesTecnicoIds = DB::table('roles')
                    ->whereRaw("LOWER({$colNombreRol}) LIKE '%tecnic%' OR LOWER({$colNombreRol}) LIKE '%técnic%'")
                    ->pluck('id');

                if ($rolesTecnicoIds->isNotEmpty()) {
                    if (Schema::hasColumn('users', 'role_id')) {
                        $tecnicos = User::whereIn('role_id', $rolesTecnicoIds)->orderBy('name')->get(['id', 'name']);
                    } elseif (Schema::hasColumn('users', 'rol_id')) {
                        $tecnicos = User::whereIn('rol_id', $rolesTecnicoIds)->orderBy('name')->get(['id', 'name']);
                    } elseif (Schema::hasTable('role_user')) {
                        $userIds = DB::table('role_user')->whereIn('role_id', $rolesTecnicoIds)->pluck('user_id');
                        $tecnicos = User::whereIn('id', $userIds)->orderBy('name')->get(['id', 'name']);
                    } elseif (Schema::hasTable('model_has_roles')) {
                        $userIds = DB::table('model_has_roles')->whereIn('role_id', $rolesTecnicoIds)->pluck('model_id');
                        $tecnicos = User::whereIn('id', $userIds)->orderBy('name')->get(['id', 'name']);
                    }
                }
            }
        } elseif (Schema::hasColumn('users', 'rol')) {
            $tecnicos = User::whereRaw("LOWER(rol) LIKE '%tecnic%' OR LOWER(rol) LIKE '%técnic%'")
                ->orderBy('name')
                ->get(['id', 'name']);
        }

        $tecnicos = $tecnicos->map(fn ($u) => [
            'id'     => $u->id,
            'nombre' => $u->name,
        ])->values();

        return Inertia::render('Logistica/DiagramaIndex', [
            'scoutings'            => $scoutings,
            'scoutingSeleccionado' => $scoutingSeleccionado,
            'actividades'          => $actividades,
            'areas'                => $areasList,
            'tecnicos'             => $tecnicos,
        ]);
    }

    /**
     * Regenera las barras del Gantt tomando las etapas y horas actuales del Scouting.
     */
    public function generarDesdeScouting(Scouting $scouting)
    {
        $scouting->load('asignaciones');

        // Eliminar tareas previas del diagrama de este scouting
        $previas = LogisticaDiagrama::where('scouting_id', $scouting->id)->get();
        foreach ($previas as $p) {
            CalendarioSyncService::eliminarPorOrigen('diagrama_logistica', $p->id);
            $p->delete();
        }

        $this->crearTareasDesdeScouting($scouting);

        return redirect()
            ->route('logistica.diagrama.index', ['scouting_id' => $scouting->id])
            ->with('success', "Diagrama de Gantt generado automáticamente desde {$scouting->folio}.");
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'scouting_id'  => 'nullable|exists:scoutings,id',
            'area_id'      => 'nullable|integer',
            'empresa'      => 'nullable|string|max:150',
            'responsable'  => 'nullable|string|max:150',
            'titulo'       => 'required|string|max:200',
            'fecha_inicio' => 'required|date',
            'fecha_fin'    => 'required|date|after_or_equal:fecha_inicio',
            'hora_inicio'  => 'required|string|max:8',
            'hora_fin'     => 'required|string|max:8',
            'color'        => 'nullable|string|max:20',
            'notas'        => 'nullable|string|max:500',
        ]);

        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $diagrama = LogisticaDiagrama::create([
            'sucursal_id'  => $sucursalActivaId ?: null,
            'scouting_id'  => $validated['scouting_id'] ?? null,
            'area_id'      => $validated['area_id'] ?: null,
            'empresa'      => $validated['empresa'] ?? null,
            'responsable'  => $validated['responsable'] ?? null,
            'titulo'       => $validated['titulo'],
            'fecha_inicio' => $validated['fecha_inicio'],
            'fecha_fin'    => $validated['fecha_fin'],
            'hora_inicio'  => $validated['hora_inicio'],
            'hora_fin'     => $validated['hora_fin'],
            'color'        => $validated['color'] ?? '#0284c7',
            'notas'        => $validated['notas'] ?? null,
            'creado_por'   => auth()->id(),
        ]);

        CalendarioSyncService::sincronizarDiagramaLogistica($diagrama);

        return back()->with('success', 'Actividad agregada al diagrama.');
    }

    public function update(Request $request, LogisticaDiagrama $diagrama)
    {
        $validated = $request->validate([
            'area_id'      => 'nullable|integer',
            'empresa'      => 'nullable|string|max:150',
            'responsable'  => 'nullable|string|max:150',
            'titulo'       => 'required|string|max:200',
            'fecha_inicio' => 'required|date',
            'fecha_fin'    => 'required|date|after_or_equal:fecha_inicio',
            'hora_inicio'  => 'required|string|max:8',
            'hora_fin'     => 'required|string|max:8',
            'color'        => 'nullable|string|max:20',
            'notas'        => 'nullable|string|max:500',
        ]);

        $diagrama->update([
            'area_id'      => $validated['area_id'] ?: null,
            'empresa'      => $validated['empresa'] ?? null,
            'responsable'  => $validated['responsable'] ?? null,
            'titulo'       => $validated['titulo'],
            'fecha_inicio' => $validated['fecha_inicio'],
            'fecha_fin'    => $validated['fecha_fin'],
            'hora_inicio'  => $validated['hora_inicio'],
            'hora_fin'     => $validated['hora_fin'],
            'color'        => $validated['color'] ?? '#0284c7',
            'notas'        => $validated['notas'] ?? null,
        ]);

        CalendarioSyncService::sincronizarDiagramaLogistica($diagrama->fresh());

        return back()->with('success', 'Actividad actualizada.');
    }

    public function destroy(LogisticaDiagrama $diagrama)
    {
        CalendarioSyncService::eliminarPorOrigen('diagrama_logistica', $diagrama->id);
        $diagrama->delete();

        return back()->with('success', 'Actividad eliminada del diagrama.');
    }

    /**
     * Genera las 4 etapas base del Scouting + asignaciones como filas iniciales del Gantt.
     */
    private function crearTareasDesdeScouting(Scouting $scouting): void
    {
        $sucursalId = $scouting->sucursal_id ?? session('sucursal_activa_id') ?? auth()->user()?->sucursal_id;
        $etapas = [
            [
                'titulo' => '1. Montaje',
                'color'  => '#0284c7',
                'fi'     => $scouting->fecha_montaje?->format('Y-m-d'),
                'ff'     => $scouting->fecha_montaje_fin?->format('Y-m-d'),
                'hi'     => $scouting->hora_montaje ?: '08:00',
                'hf'     => $scouting->hora_montaje_fin ?: '18:00',
            ],
            [
                'titulo' => '2. Ensayos',
                'color'  => '#7c3aed',
                'fi'     => $scouting->fecha_ensayo?->format('Y-m-d'),
                'ff'     => $scouting->fecha_ensayo_fin?->format('Y-m-d'),
                'hi'     => $scouting->hora_ensayo ?: '09:00',
                'hf'     => $scouting->hora_ensayo_fin ?: '18:00',
            ],
            [
                'titulo' => '3. Evento',
                'color'  => '#059669',
                'fi'     => $scouting->fecha_evento?->format('Y-m-d'),
                'ff'     => $scouting->fecha_evento_fin?->format('Y-m-d'),
                'hi'     => $scouting->hora_evento ?: '09:00',
                'hf'     => $scouting->hora_evento_fin ?: '22:00',
            ],
            [
                'titulo' => '4. Desmontaje',
                'color'  => '#d97706',
                'fi'     => $scouting->fecha_desmontaje?->format('Y-m-d'),
                'ff'     => $scouting->fecha_desmontaje_fin?->format('Y-m-d'),
                'hi'     => $scouting->hora_desmontaje ?: '18:00',
                'hf'     => $scouting->hora_desmontaje_fin ?: '23:59',
            ],
        ];

        $responsablesResumen = $scouting->asignaciones
            ->map(fn ($a) => $a->tecnico)
            ->filter()
            ->unique()
            ->implode(', ');

        foreach ($etapas as $etapa) {
            if (empty($etapa['fi'])) {
                continue;
            }

            $diagrama = LogisticaDiagrama::create([
                'sucursal_id'  => $sucursalId,
                'scouting_id'  => $scouting->id,
                'area_id'      => null,
                'empresa'      => $scouting->venue_nombre ?: null,
                'responsable'  => $responsablesResumen ?: null,
                'titulo'       => $etapa['titulo'],
                'fecha_inicio' => $etapa['fi'],
                'fecha_fin'    => $etapa['ff'] ?: $etapa['fi'],
                'hora_inicio'  => $etapa['hi'],
                'hora_fin'     => $etapa['hf'],
                'color'        => $etapa['color'],
                'notas'        => "[{$scouting->folio}] {$scouting->evento}",
                'creado_por'   => auth()->id(),
            ]);

            CalendarioSyncService::sincronizarDiagramaLogistica($diagrama);
        }
    }
}