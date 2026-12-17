<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Proveedor;
use App\Models\Scouting;
use App\Models\ScoutingAsignacion;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use App\Services\CalendarioSyncService;

class ScoutingController extends Controller
{
    public function index(Request $request)
    {
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $query = Scouting::with(['cliente', 'asignaciones.proveedor', 'asignaciones.tecnicoUsuario'])
            ->orderByDesc('id');

        if ($sucursalActivaId && Schema::hasColumn('scoutings', 'sucursal_id')) {
            $query->where('sucursal_id', $sucursalActivaId);
        }

        // 1. Catálogo de Venues / Salones (detecta tabla venues o salones)
        $tablaVenues = Schema::hasTable('venues') ? 'venues' : (Schema::hasTable('salones') ? 'salones' : null);
        $salonesMap  = collect();
        $salonesList = [];

        if ($tablaVenues) {
            $salonesRaw  = DB::table($tablaVenues)->orderBy('nombre')->get();
            $salonesMap  = $salonesRaw->keyBy('id');
            $salonesList = $salonesRaw->map(function ($s) {
                $contacto = trim(
                    ($s->contacto ?? $s->contacto_nombre ?? $s->encargado ?? '') .
                    (!empty($s->telefono) ? " - {$s->telefono}" : '')
                );
                $direccion = $s->direccion ?? $s->ubicacion ?? $s->domicilio ?? '';
                $url       = $s->url ?? $s->url_ubicacion ?? $s->maps_url ?? '';

                return [
                    'id'        => $s->id,
                    'nombre'    => $s->nombre ?? "Venue #{$s->id}",
                    'direccion' => $direccion,
                    'contacto'  => $contacto,
                    'url'       => $url,
                ];
            })->values();
        }

        // 2. Catálogo de Áreas
        $areasMap  = collect();
        $areasList = [];
        if (Schema::hasTable('areas')) {
            $areasRaw  = DB::table('areas')->orderBy('nombre')->get();
            $areasMap  = $areasRaw->keyBy('id');
            $areasList = $areasRaw->map(fn ($a) => [
                'id'     => $a->id,
                'nombre' => $a->nombre ?? "Área #{$a->id}",
            ])->values();
        }

        // 3. Usuarios cuyo rol sea Técnico (soporta roles.name / roles.nombre y role_id / rol_id / pivot)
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
                        $tecnicos = User::whereIn('role_id', $rolesTecnicoIds)
                            ->orderBy('name')
                            ->get(['id', 'name']);
                    } elseif (Schema::hasColumn('users', 'rol_id')) {
                        $tecnicos = User::whereIn('rol_id', $rolesTecnicoIds)
                            ->orderBy('name')
                            ->get(['id', 'name']);
                    } elseif (Schema::hasTable('role_user')) {
                        $userIds = DB::table('role_user')
                            ->whereIn('role_id', $rolesTecnicoIds)
                            ->pluck('user_id');
                        $tecnicos = User::whereIn('id', $userIds)
                            ->orderBy('name')
                            ->get(['id', 'name']);
                    } elseif (Schema::hasTable('model_has_roles')) {
                        $userIds = DB::table('model_has_roles')
                            ->whereIn('role_id', $rolesTecnicoIds)
                            ->pluck('model_id');
                        $tecnicos = User::whereIn('id', $userIds)
                            ->orderBy('name')
                            ->get(['id', 'name']);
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

        // 4. Listado de Scoutings
        $scoutings = $query->get()->map(function (Scouting $s) use ($salonesMap, $areasMap) {
            $cliente = $s->cliente;
            $clienteEmpresa = $cliente?->nombre_comercial
                ?: ($cliente?->razon_social ?? $cliente?->nombre ?? 'Sin cliente');

            $clienteContacto = trim(
                ($cliente?->contacto_nombre ?? $cliente?->nombre ?? '') .
                (!empty($cliente?->telefono) ? " / {$cliente->telefono}" : '')
            );

            $salon = $s->salon_id ? $salonesMap->get($s->salon_id) : null;
            $venueNombre = $s->venue_nombre ?: ($salon->nombre ?? '');
            $ubicacionVenue = $s->ubicacion_venue ?: ($salon->direccion ?? $salon->ubicacion ?? '');

            return [
                'id'                      => $s->id,
                'folio'                   => $s->folio,
                'fecha'                   => $s->fecha?->format('Y-m-d') ?? '',
                'hora'                    => $s->hora ?? '',
                'cliente_id'              => $s->cliente_id ?? '',
                'cliente_nombre'          => $clienteEmpresa,
                'cliente_contacto_tel'    => $clienteContacto ?: '-',
                'evento'                  => $s->evento,
                'salon_id'                => $s->salon_id ?? '',
                'venue_nombre'            => $venueNombre,
                'ubicacion_venue'         => $ubicacionVenue,
                'url_ubicacion'           => $s->url_ubicacion ?? '',
                'contacto_venue'          => $s->contacto_venue ?? '',
                'plano_venue_url'         => $s->plano_venue ? Storage::url($s->plano_venue) : null,

                'fecha_montaje'           => $s->fecha_montaje?->format('Y-m-d') ?? '',
                'hora_montaje'            => $s->hora_montaje ?? '',
                'fecha_montaje_fin'       => $s->fecha_montaje_fin?->format('Y-m-d') ?? '',
                'hora_montaje_fin'        => $s->hora_montaje_fin ?? '',

                'fecha_ensayo'            => $s->fecha_ensayo?->format('Y-m-d') ?? '',
                'hora_ensayo'             => $s->hora_ensayo ?? '',
                'fecha_ensayo_fin'        => $s->fecha_ensayo_fin?->format('Y-m-d') ?? '',
                'hora_ensayo_fin'         => $s->hora_ensayo_fin ?? '',

                'fecha_evento'            => $s->fecha_evento?->format('Y-m-d') ?? '',
                'hora_evento'             => $s->hora_evento ?? '',
                'fecha_evento_fin'        => $s->fecha_evento_fin?->format('Y-m-d') ?? '',
                'hora_evento_fin'         => $s->hora_evento_fin ?? '',

                'fecha_desmontaje'        => $s->fecha_desmontaje?->format('Y-m-d') ?? '',
                'hora_desmontaje'         => $s->hora_desmontaje ?? '',
                'fecha_desmontaje_fin'    => $s->fecha_desmontaje_fin?->format('Y-m-d') ?? '',
                'hora_desmontaje_fin'     => $s->hora_desmontaje_fin ?? '',

                'estatus'                 => $s->estatus ?: 'programado',
                'observaciones_generales' => $s->observaciones_generales ?? '',
                'asignaciones'            => $s->asignaciones->map(function (ScoutingAsignacion $a) use ($areasMap) {
                    $areaObj = $a->area_id ? $areasMap->get($a->area_id) : null;
                    $provNombre = $a->proveedor?->nombre_comercial
                        ?: ($a->proveedor?->razon_social ?? '-');
                    $tecNombre = $a->tecnicoUsuario?->name ?: ($a->tecnico ?? '');

                    return [
                        'id'                  => $a->id,
                        'area_id'             => $a->area_id ?? '',
                        'area_nombre'         => $a->area_nombre ?: ($areaObj->nombre ?? '-'),
                        'proveedor_id'        => $a->proveedor_id ?? '',
                        'proveedor_nombre'    => $provNombre,
                        'tecnico_user_id'     => $a->tecnico_user_id ?? '',
                        'tecnico'             => $tecNombre,
                        'observacion_tecnica' => $a->observacion_tecnica ?? '',
                    ];
                })->values(),
            ];
        });

        // 5. Catálogo de clientes
        $clientes = Cliente::all()->map(fn ($c) => [
            'id'     => $c->id,
            'nombre' => $c->nombre_comercial ?: ($c->razon_social ?: ($c->nombre ?? "Cliente #{$c->id}")),
        ])->sortBy('nombre')->values();

        // 6. Catálogo de proveedores
        $proveedores = Proveedor::orderByRaw('COALESCE(NULLIF(nombre_comercial, ""), razon_social) ASC')
            ->get()
            ->map(fn ($p) => [
                'id'     => $p->id,
                'nombre' => $p->nombre_comercial ?: $p->razon_social,
            ]);

        $ultimoId = (int) Scouting::max('id');
        $folioSiguiente = 'SCT-' . str_pad((string) ($ultimoId + 1), 4, '0', STR_PAD_LEFT);

        return Inertia::render('Logistica/ScoutingIndex', [
            'scoutings'      => $scoutings,
            'clientes'       => $clientes,
            'salones'        => $salonesList,
            'areas'          => $areasList,
            'proveedores'    => $proveedores,
            'tecnicos'       => $tecnicos,
            'folioSiguiente' => $folioSiguiente,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validarDatos($request);

        $ultimoId = (int) Scouting::max('id');
        $folio    = 'SCT-' . str_pad((string) ($ultimoId + 1), 4, '0', STR_PAD_LEFT);

        $rutaPlano = $request->hasFile('plano_venue')
            ? $request->file('plano_venue')->store('logistica/scoutings/planos', 'public')
            : null;

        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        DB::transaction(function () use ($validated, $folio, $rutaPlano, $sucursalActivaId) {
            $scouting = Scouting::create([
                'sucursal_id'             => $sucursalActivaId ?: null,
                'folio'                   => $folio,
                'fecha'                   => $validated['fecha'],
                'hora'                    => $validated['hora'] ?? null,
                'cliente_id'              => $validated['cliente_id'] ?: null,
                'evento'                  => $validated['evento'],
                'salon_id'                => $validated['salon_id'] ?: null,
                'venue_nombre'            => $validated['venue_nombre'] ?? null,
                'ubicacion_venue'         => $validated['ubicacion_venue'] ?? null,
                'url_ubicacion'           => $validated['url_ubicacion'] ?? null,
                'contacto_venue'          => $validated['contacto_venue'] ?? null,
                'plano_venue'             => $rutaPlano,
                'fecha_montaje'           => $validated['fecha_montaje'] ?? null,
                'hora_montaje'            => $validated['hora_montaje'] ?? null,
                'fecha_montaje_fin'       => $validated['fecha_montaje_fin'] ?? null,
                'hora_montaje_fin'        => $validated['hora_montaje_fin'] ?? null,
                'fecha_ensayo'            => $validated['fecha_ensayo'] ?? null,
                'hora_ensayo'             => $validated['hora_ensayo'] ?? null,
                'fecha_ensayo_fin'        => $validated['fecha_ensayo_fin'] ?? null,
                'hora_ensayo_fin'         => $validated['hora_ensayo_fin'] ?? null,
                'fecha_evento'            => $validated['fecha_evento'] ?? null,
                'hora_evento'             => $validated['hora_evento'] ?? null,
                'fecha_evento_fin'        => $validated['fecha_evento_fin'] ?? null,
                'hora_evento_fin'         => $validated['hora_evento_fin'] ?? null,
                'fecha_desmontaje'        => $validated['fecha_desmontaje'] ?? null,
                'hora_desmontaje'         => $validated['hora_desmontaje'] ?? null,
                'fecha_desmontaje_fin'    => $validated['fecha_desmontaje_fin'] ?? null,
                'hora_desmontaje_fin'     => $validated['hora_desmontaje_fin'] ?? null,
                'estatus'                 => $validated['estatus'],
                'observaciones_generales' => $validated['observaciones_generales'] ?? null,
            ]);

            $this->sincronizarAsignaciones($scouting, $validated['asignaciones'] ?? []);
            CalendarioSyncService::sincronizarScouting($scouting->fresh());
        });

        return back()->with('success', "Scouting {$folio} registrado correctamente.");
    }

    public function update(Request $request, Scouting $scouting)
    {
        $validated = $this->validarDatos($request);

        DB::transaction(function () use ($request, $scouting, $validated) {
            $datos = [
                'fecha'                   => $validated['fecha'],
                'hora'                    => $validated['hora'] ?? null,
                'cliente_id'              => $validated['cliente_id'] ?: null,
                'evento'                  => $validated['evento'],
                'salon_id'                => $validated['salon_id'] ?: null,
                'venue_nombre'            => $validated['venue_nombre'] ?? null,
                'ubicacion_venue'         => $validated['ubicacion_venue'] ?? null,
                'url_ubicacion'           => $validated['url_ubicacion'] ?? null,
                'contacto_venue'          => $validated['contacto_venue'] ?? null,
                'fecha_montaje'           => $validated['fecha_montaje'] ?? null,
                'hora_montaje'            => $validated['hora_montaje'] ?? null,
                'fecha_montaje_fin'       => $validated['fecha_montaje_fin'] ?? null,
                'hora_montaje_fin'        => $validated['hora_montaje_fin'] ?? null,
                'fecha_ensayo'            => $validated['fecha_ensayo'] ?? null,
                'hora_ensayo'             => $validated['hora_ensayo'] ?? null,
                'fecha_ensayo_fin'        => $validated['fecha_ensayo_fin'] ?? null,
                'hora_ensayo_fin'         => $validated['hora_ensayo_fin'] ?? null,
                'fecha_evento'            => $validated['fecha_evento'] ?? null,
                'hora_evento'             => $validated['hora_evento'] ?? null,
                'fecha_evento_fin'        => $validated['fecha_evento_fin'] ?? null,
                'hora_evento_fin'         => $validated['hora_evento_fin'] ?? null,
                'fecha_desmontaje'        => $validated['fecha_desmontaje'] ?? null,
                'hora_desmontaje'         => $validated['hora_desmontaje'] ?? null,
                'fecha_desmontaje_fin'    => $validated['fecha_desmontaje_fin'] ?? null,
                'hora_desmontaje_fin'     => $validated['hora_desmontaje_fin'] ?? null,
                'estatus'                 => $validated['estatus'],
                'observaciones_generales' => $validated['observaciones_generales'] ?? null,
            ];

            if ($request->hasFile('plano_venue')) {
                if ($scouting->plano_venue) {
                    Storage::disk('public')->delete($scouting->plano_venue);
                }
                $datos['plano_venue'] = $request->file('plano_venue')
                    ->store('logistica/scoutings/planos', 'public');
            }

            $scouting->update($datos);
            $this->sincronizarAsignaciones($scouting, $validated['asignaciones'] ?? []);
            CalendarioSyncService::sincronizarScouting($scouting->fresh());
        });

        return back()->with('success', "Scouting {$scouting->folio} actualizado.");
    }

    public function updateStatus(Request $request, Scouting $scouting)
    {
        $validated = $request->validate([
            'estatus' => 'required|in:programado,en_proceso,realizado,cancelado',
        ]);

        $scouting->update(['estatus' => $validated['estatus']]);
        CalendarioSyncService::sincronizarScouting($scouting->fresh());

        return back()->with('success', "Estatus de {$scouting->folio} actualizado.");
    }

    public function destroy(Scouting $scouting)
    {
        // Eliminar del calendario todos los bloques (Montaje, Ensayos, Evento, Desmontaje)
        CalendarioSyncService::eliminarScouting($scouting);

        if ($scouting->plano_venue) {
            Storage::disk('public')->delete($scouting->plano_venue);
        }

        $folio = $scouting->folio;
        $scouting->delete();

        return back()->with('success', "Scouting {$folio} y sus eventos en el calendario fueron eliminados.");
    }

    private function validarDatos(Request $request): array
    {
        return $request->validate([
            'fecha'                              => 'required|date',
            'hora'                               => 'nullable|string|max:15',
            'cliente_id'                         => 'nullable|integer',
            'evento'                             => 'required|string|max:255',
            'salon_id'                           => 'nullable|integer',
            'venue_nombre'                       => 'nullable|string|max:255',
            'ubicacion_venue'                    => 'nullable|string|max:1000',
            'url_ubicacion'                      => 'nullable|string|max:500',
            'contacto_venue'                     => 'nullable|string|max:255',
            'plano_venue'                        => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:15360',
            'fecha_montaje'                      => 'nullable|date',
            'hora_montaje'                       => 'nullable|string|max:15',
            'fecha_montaje_fin'                  => 'nullable|date',
            'hora_montaje_fin'                   => 'nullable|string|max:15',
            'fecha_ensayo'                       => 'nullable|date',
            'hora_ensayo'                        => 'nullable|string|max:15',
            'fecha_ensayo_fin'                   => 'nullable|date',
            'hora_ensayo_fin'                    => 'nullable|string|max:15',
            'fecha_evento'                       => 'nullable|date',
            'hora_evento'                        => 'nullable|string|max:15',
            'fecha_evento_fin'                   => 'nullable|date',
            'hora_evento_fin'                    => 'nullable|string|max:15',
            'fecha_desmontaje'                   => 'nullable|date',
            'hora_desmontaje'                    => 'nullable|string|max:15',
            'fecha_desmontaje_fin'               => 'nullable|date',
            'hora_desmontaje_fin'                => 'nullable|string|max:15',
            'estatus'                            => 'required|in:programado,en_proceso,realizado,cancelado',
            'observaciones_generales'            => 'nullable|string|max:2000',
            'asignaciones'                       => 'nullable|array',
            'asignaciones.*.area_id'             => 'nullable|integer',
            'asignaciones.*.area_nombre'         => 'nullable|string|max:150',
            'asignaciones.*.proveedor_id'        => 'nullable|integer',
            'asignaciones.*.tecnico_user_id'     => 'nullable|integer',
            'asignaciones.*.tecnico'             => 'nullable|string|max:200',
            'asignaciones.*.observacion_tecnica' => 'nullable|string|max:1000',
        ]);
    }

    private function sincronizarAsignaciones(Scouting $scouting, array $asignaciones): void
    {
        $scouting->asignaciones()->delete();

        foreach ($asignaciones as $item) {
            $tieneDatos = !empty($item['area_id'])
                || !empty($item['area_nombre'])
                || !empty($item['proveedor_id'])
                || !empty($item['tecnico_user_id'])
                || !empty($item['tecnico'])
                || !empty($item['observacion_tecnica']);

            if (!$tieneDatos) {
                continue;
            }

            $tecUserId = !empty($item['tecnico_user_id']) ? (int) $item['tecnico_user_id'] : null;
            $tecNombre = $item['tecnico'] ?? null;
            if ($tecUserId && empty($tecNombre)) {
                $tecNombre = User::find($tecUserId)?->name;
            }

            $scouting->asignaciones()->create([
                'area_id'             => !empty($item['area_id']) ? (int) $item['area_id'] : null,
                'area_nombre'         => $item['area_nombre'] ?? null,
                'proveedor_id'        => !empty($item['proveedor_id']) ? (int) $item['proveedor_id'] : null,
                'tecnico_user_id'     => $tecUserId,
                'tecnico'             => $tecNombre,
                'observacion_tecnica' => $item['observacion_tecnica'] ?? null,
            ]);
        }
    }

    public function guardarObservacionTecnico(Request $request, ScoutingAsignacion $asignacion)
    {
        $user = $request->user();
        $esSuperOJefe = $user->hasRole('Super Usuario') || $user->hasRole('Jefe de Departamento');
        $esTecnicoAsignado = (int) $asignacion->tecnico_user_id === (int) $user->id;

        abort_unless(
            $esSuperOJefe || $esTecnicoAsignado,
            403,
            'Solo el técnico asignado o un supervisor puede editar esta observación.'
        );

        $validated = $request->validate([
            'observacion_tecnica' => 'nullable|string|max:1000',
        ]);

        $asignacion->update([
            'observacion_tecnica' => $validated['observacion_tecnica'] ?? null,
        ]);

        return back()->with('success', 'Observación técnica guardada correctamente.');
    }
}