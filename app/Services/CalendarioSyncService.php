<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CalendarioSyncService
{
    public static function resolverTabla(): ?string
    {
        foreach (['calendario_eventos', 'eventos', 'calendarios', 'events'] as $tabla) {
            if (Schema::hasTable($tabla)) {
                return $tabla;
            }
        }
        return null;
    }

    public static function sincronizarScouting($scouting): void
    {
        $tabla = self::resolverTabla();
        if (!$tabla) {
            return;
        }

        self::eliminarPorOrigen('scouting', $scouting->id, $scouting->folio ?? null);

        if ($scouting->estatus === 'cancelado') {
            return;
        }

        $etapas = [
            [
                'tipo'      => 'MONTAJE',
                'color'     => '#0284c7',
                'fecha_ini' => $scouting->fecha_montaje?->format('Y-m-d'),
                'hora_ini'  => $scouting->hora_montaje,
                'fecha_fin' => $scouting->fecha_montaje_fin?->format('Y-m-d'),
                'hora_fin'  => $scouting->hora_montaje_fin,
            ],
            [
                'tipo'      => 'ENSAYOS',
                'color'     => '#7c3aed',
                'fecha_ini' => $scouting->fecha_ensayo?->format('Y-m-d'),
                'hora_ini'  => $scouting->hora_ensayo,
                'fecha_fin' => $scouting->fecha_ensayo_fin?->format('Y-m-d'),
                'hora_fin'  => $scouting->hora_ensayo_fin,
            ],
            [
                'tipo'      => 'EVENTO',
                'color'     => '#059669',
                'fecha_ini' => $scouting->fecha_evento?->format('Y-m-d'),
                'hora_ini'  => $scouting->hora_evento,
                'fecha_fin' => $scouting->fecha_evento_fin?->format('Y-m-d'),
                'hora_fin'  => $scouting->hora_evento_fin,
            ],
            [
                'tipo'      => 'DESMONTAJE',
                'color'     => '#d97706',
                'fecha_ini' => $scouting->fecha_desmontaje?->format('Y-m-d'),
                'hora_ini'  => $scouting->hora_desmontaje,
                'fecha_fin' => $scouting->fecha_desmontaje_fin?->format('Y-m-d'),
                'hora_fin'  => $scouting->hora_desmontaje_fin,
            ],
        ];

        $deptoLogisticaId = Schema::hasTable('departamentos')
            ? DB::table('departamentos')->where('nombre', 'like', '%Log%')->value('id')
            : null;

        $urlDestino = route('logistica.scouting.index', [], false);
        $sucursalId = $scouting->sucursal_id ?? session('sucursal_activa_id') ?? auth()->user()?->sucursal_id;

        foreach ($etapas as $etapa) {
            if (empty($etapa['fecha_ini'])) {
                continue;
            }

            $fechaInicio = $etapa['fecha_ini'];
            $fechaFin    = $etapa['fecha_fin'] ?: $fechaInicio;
            $horaInicio  = $etapa['hora_ini'] ?: '08:00';
            $horaFin     = $etapa['hora_fin'] ?: '20:00';

            if (strlen($horaInicio) === 5) {
                $horaInicio .= ':00';
            }
            if (strlen($horaFin) === 5) {
                $horaFin .= ':00';
            }

            $titulo = "[{$scouting->folio}] {$etapa['tipo']} - {$scouting->evento}";
            $resumen = trim(implode("\n", array_filter([
                "Scouting: {$scouting->folio}",
                "Etapa: {$etapa['tipo']}",
                $scouting->venue_nombre ? "Venue: {$scouting->venue_nombre}" : null,
                $scouting->contacto_venue ? "Contacto Venue: {$scouting->contacto_venue}" : null,
                'Horario: ' . substr($horaInicio, 0, 5) . ' - ' . substr($horaFin, 0, 5),
            ])));

            self::guardarBloqueCalendario([
                'sucursal_id'  => $sucursalId,
                'titulo'       => $titulo,
                'resumen'      => $resumen,
                'color'        => $etapa['color'],
                'fecha_inicio' => "{$fechaInicio} {$horaInicio}",
                'fecha_fin'    => "{$fechaFin} {$horaFin}",
                'origen_tipo'  => 'scouting',
                'origen_id'    => $scouting->id,
                'origen_url'   => $urlDestino,
            ], $deptoLogisticaId);
        }
    }

    public static function eliminarScouting($scouting): void
    {
        self::eliminarPorOrigen('scouting', $scouting->id, $scouting->folio ?? null);
    }

    /**
     * Método interno genérico para insertar y vincular con tabla pivote departamentos.
     */
    protected static function guardarBloqueCalendario(array $datos, ?int $departamentoId): void
    {
        $tabla = self::resolverTabla();
        if (!$tabla) {
            return;
        }

        $columnas = Schema::getColumnListing($tabla);

        $registro = [
            'sucursal_id'     => $datos['sucursal_id'] ?? session('sucursal_activa_id') ?? auth()->user()?->sucursal_id,
            'titulo'          => $datos['titulo'],
            'mensaje'         => $datos['resumen'],
            'color'           => $datos['color'] ?? '#0277bd',
            'creado_por'      => auth()->id() ?? 1,
            'departamento_id' => $departamentoId,
            'destinatario_id' => $datos['destinatario_id'] ?? null,
            'fecha_inicio'    => $datos['fecha_inicio'],
            'fecha_fin'       => $datos['fecha_fin'],
            'created_at'      => now(),
            'updated_at'      => now(),
        ];

        if (in_array('origen_tipo', $columnas)) {
            $registro['origen_tipo'] = $datos['origen_tipo'];
        }
        if (in_array('origen_id', $columnas)) {
            $registro['origen_id'] = $datos['origen_id'];
        }
        if (in_array('origen_url', $columnas)) {
            $registro['origen_url'] = $datos['origen_url'];
        }
        if (in_array('resumen', $columnas)) {
            $registro['resumen'] = $datos['resumen'];
        }

        $eventoId = DB::table($tabla)->insertGetId($registro);

        if ($departamentoId && class_exists(\App\Models\CalendarioEvento::class)) {
            $modelo = \App\Models\CalendarioEvento::find($eventoId);
            if ($modelo && method_exists($modelo, 'departamentos')) {
                $modelo->departamentos()->syncWithoutDetaching([$departamentoId]);
            }
        }
    }

    /**
     * Elimina del calendario los eventos previos de cualquier módulo (renta, compra, scouting, importacion).
     */
    public static function eliminarPorOrigen(string $origenTipo, int $origenId, ?string $folio = null): void
    {
        $tabla = self::resolverTabla();
        if (!$tabla) {
            return;
        }

        $columnas = Schema::getColumnListing($tabla);
        $query = DB::table($tabla);

        $query->where(function ($q) use ($columnas, $origenTipo, $origenId, $folio) {
            if (in_array('origen_tipo', $columnas) && in_array('origen_id', $columnas)) {
                $q->orWhere(function ($sub) use ($origenTipo, $origenId) {
                    $sub->where('origen_tipo', $origenTipo)
                        ->where('origen_id', $origenId);
                });
            }
            if (in_array('titulo', $columnas) && !empty($folio)) {
                $q->orWhere('titulo', 'like', "%[{$folio}]%");
            }
        });

        $ids = $query->pluck('id');
        if ($ids->isNotEmpty()) {
            foreach (['calendario_evento_departamento', 'calendario_departamento', 'departamento_calendario_evento'] as $pivote) {
                if (Schema::hasTable($pivote)) {
                    DB::table($pivote)->whereIn('calendario_evento_id', $ids)->delete();
                }
            }
            DB::table($tabla)->whereIn('id', $ids)->delete();
        }
    }

    /**
     * Sincroniza una Renta en el calendario bajo el departamento "Rentas" / "Logística".
     */
    public static function sincronizarRenta($renta): void
    {
        $folio = $renta->folio ?? "RNT-{$renta->id}";
        self::eliminarPorOrigen('renta', $renta->id, $folio);

        if (in_array(strtolower($renta->estatus ?? ''), ['cancelada', 'cancelado'])) {
            return;
        }

        $deptoId = Schema::hasTable('departamentos')
            ? DB::table('departamentos')->where('nombre', 'like', '%Rent%')->value('id')
                ?? DB::table('departamentos')->where('nombre', 'like', '%Log%')->value('id')
            : null;

        $fechaInicio = !empty($renta->fecha_inicio)
            ? \Carbon\Carbon::parse($renta->fecha_inicio)->format('Y-m-d') . ' 09:00:00'
            : now()->format('Y-m-d') . ' 09:00:00';
        $fechaFin = !empty($renta->fecha_fin)
            ? \Carbon\Carbon::parse($renta->fecha_fin)->format('Y-m-d') . ' 20:00:00'
            : \Carbon\Carbon::parse($fechaInicio)->format('Y-m-d') . ' 20:00:00';

        $clienteNombre = $renta->cliente->nombre_comercial
            ?? $renta->cliente->razon_social
            ?? $renta->cliente->nombre
            ?? $renta->cliente_nombre
            ?? '';

        $resumen = trim(implode("\n", array_filter([
            "Renta: {$folio}",
            $clienteNombre ? "Cliente: {$clienteNombre}" : null,
            !empty($renta->evento) ? "Evento: {$renta->evento}" : null,
            !empty($renta->estatus) ? "Estatus: {$renta->estatus}" : null,
        ])));

        self::guardarBloqueCalendario([
            'sucursal_id'  => $renta->sucursal_id ?? null,
            'titulo'       => "[{$folio}] RENTA" . (!empty($renta->evento) ? " - {$renta->evento}" : ''),
            'resumen'      => $resumen,
            'color'        => '#1d4ed8',
            'fecha_inicio' => $fechaInicio,
            'fecha_fin'    => $fechaFin,
            'origen_tipo'  => 'renta',
            'origen_id'    => $renta->id,
            'origen_url'   => route('rentas.index', [], false),
        ], $deptoId);
    }

    /**
     * Sincroniza una Compra (Nacional o Internacional) en el calendario bajo "Compras".
     */
    public static function sincronizarCompra($compra, string $tipo = 'nacional'): void
    {
        $folio = $compra->folio ?? "CMP-{$compra->id}";
        self::eliminarPorOrigen('compra', $compra->id, $folio);

        if (in_array(strtolower($compra->estatus ?? ''), ['cancelada', 'cancelado'])) {
            return;
        }

        $deptoId = Schema::hasTable('departamentos')
            ? DB::table('departamentos')->where('nombre', 'like', '%Compr%')->value('id')
            : null;

        $fechaBase = $compra->fecha_entrega ?? $compra->fecha_estimada ?? $compra->fecha_compra ?? $compra->fecha ?? $compra->created_at;
        $fechaStr  = \Carbon\Carbon::parse($fechaBase)->format('Y-m-d');

        $proveedorNombre = $compra->proveedor->nombre_comercial
            ?? $compra->proveedor->razon_social
            ?? $compra->proveedor_nombre
            ?? '';

        $url = $tipo === 'internacional'
            ? route('compras.internacionales.index', [], false)
            : route('compras.nacionales.index', [], false);

        $resumen = trim(implode("\n", array_filter([
            "Compra {$tipo}: {$folio}",
            $proveedorNombre ? "Proveedor: {$proveedorNombre}" : null,
            !empty($compra->estatus) ? "Estatus: {$compra->estatus}" : null,
        ])));

        self::guardarBloqueCalendario([
            'sucursal_id'  => $compra->sucursal_id ?? null,
            'titulo'       => "[{$folio}] COMPRA " . strtoupper($tipo),
            'resumen'      => $resumen,
            'color'        => '#d97706',
            'fecha_inicio' => "{$fechaStr} 09:00:00",
            'fecha_fin'    => "{$fechaStr} 18:00:00",
            'origen_tipo'  => 'compra',
            'origen_id'    => $compra->id,
            'origen_url'   => $url,
        ], $deptoId);
    }

    /**
     * Sincroniza una Importación en el calendario bajo "Importaciones" / "Compras" / "Logística".
     */
    public static function sincronizarImportacion($importacion): void
    {
        $folio = $importacion->folio ?? "IMP-{$importacion->id}";
        self::eliminarPorOrigen('importacion', $importacion->id, $folio);

        if (in_array(strtolower($importacion->estatus ?? ''), ['cancelada', 'cancelado'])) {
            return;
        }

        $deptoId = Schema::hasTable('departamentos')
            ? DB::table('departamentos')->where('nombre', 'like', '%Import%')->value('id')
                ?? DB::table('departamentos')->where('nombre', 'like', '%Compr%')->value('id')
                ?? DB::table('departamentos')->where('nombre', 'like', '%Log%')->value('id')
            : null;

        $fechaIniBase = $importacion->fecha ?? $importacion->created_at;
        $fechaFinBase = $importacion->fecha_llegada_estimada ?? $fechaIniBase;

        $fechaInicio = \Carbon\Carbon::parse($fechaIniBase)->format('Y-m-d') . ' 09:00:00';
        $fechaFin    = \Carbon\Carbon::parse($fechaFinBase)->format('Y-m-d') . ' 18:00:00';

        $proveedorNombre = $importacion->compra?->proveedor?->nombre_comercial
            ?? $importacion->compra?->proveedor?->razon_social
            ?? '';

        $logisticaNombre = $importacion->companiaLogistica?->nombre_comercial
            ?? $importacion->companiaLogistica?->razon_social
            ?? '';

        $resumen = trim(implode("\n", array_filter([
            "Importación: {$folio}",
            $proveedorNombre ? "Proveedor: {$proveedorNombre}" : null,
            $logisticaNombre ? "Logística: {$logisticaNombre}" : null,
            !empty($importacion->pedimento) ? "Pedimento: {$importacion->pedimento}" : null,
            !empty($importacion->estatus) ? "Estatus: {$importacion->estatus}" : null,
        ])));

        self::guardarBloqueCalendario([
            'sucursal_id'  => $importacion->sucursal_id ?? null,
            'titulo'       => "[{$folio}] IMPORTACIÓN" . (!empty($importacion->equipo_resumen) ? " - {$importacion->equipo_resumen}" : ''),
            'resumen'      => $resumen,
            'color'        => '#0f766e',
            'fecha_inicio' => $fechaInicio,
            'fecha_fin'    => $fechaFin,
            'origen_tipo'  => 'importacion',
            'origen_id'    => $importacion->id,
            'origen_url'   => route('importaciones.index', [], false),
        ], $deptoId);
    }

    public static function sincronizarDiagramaLogistica($diagrama): void
    {
        self::eliminarPorOrigen('diagrama_logistica', $diagrama->id);

        $deptoId = Schema::hasTable('departamentos')
            ? DB::table('departamentos')->where('nombre', 'like', '%Log%')->value('id')
            : null;

        $f1 = $diagrama->fecha_inicio->format('Y-m-d');
        $f2 = $diagrama->fecha_fin->format('Y-m-d');
        $h1 = substr((string) $diagrama->hora_inicio, 0, 5) . ':00';
        $h2 = substr((string) $diagrama->hora_fin, 0, 5) . ':00';

        $resumen = trim(implode("\n", array_filter([
            "Diagrama de Logística: {$diagrama->titulo}",
            $diagrama->empresa ? "Empresa: {$diagrama->empresa}" : null,
            'Horario: ' . substr($h1, 0, 5) . ' - ' . substr($h2, 0, 5),
        ])));

        self::guardarBloqueCalendario([
            'sucursal_id'  => $diagrama->sucursal_id ?? null,
            'titulo'       => "[LOGÍSTICA] {$diagrama->titulo}",
            'resumen'      => $resumen,
            'color'        => $diagrama->color ?? '#0284c7',
            'fecha_inicio' => "{$f1} {$h1}",
            'fecha_fin'    => "{$f2} {$h2}",
            'origen_tipo'  => 'diagrama_logistica',
            'origen_id'    => $diagrama->id,
            'origen_url'   => route('logistica.diagrama.index', [], false),
        ], $deptoId);
    }

    /**
     * Sincroniza un registro de Mantenimiento en el calendario.
     */
    public static function sincronizarMantenimiento($mantenimiento): void
    {
        self::eliminarPorOrigen('mantenimiento', $mantenimiento->id);

        if (empty($mantenimiento->fecha_inicio)) {
            return;
        }

        $deptoId = Schema::hasTable('departamentos')
            ? DB::table('departamentos')->where('nombre', 'like', '%Manten%')->value('id')
            : null;

        $fechaIni = $mantenimiento->fecha_inicio->format('Y-m-d');
        $horaIni  = $mantenimiento->hora_inicio ?: '08:00:00';

        $fechaFin = $mantenimiento->fecha_fin
            ? $mantenimiento->fecha_fin->format('Y-m-d')
            : $fechaIni;
        $horaFin  = $mantenimiento->hora_fin ?: '18:00:00';

        $titulo = $mantenimiento->titulo
            ?: trim(($mantenimiento->actividad?->nombre ?? 'Mantenimiento') . ' - ' . ($mantenimiento->zona?->nombre ?? ''));

        $resumen = trim(implode("\n", array_filter([
            $mantenimiento->especificar ? "Actividad: {$mantenimiento->especificar}" : null,
            $mantenimiento->zona?->nombre ? "Zona: {$mantenimiento->zona->nombre}" : null,
            $mantenimiento->estado ? "Estado: {$mantenimiento->estado}" : null,
            $mantenimiento->realizo ? "Realizó: {$mantenimiento->realizo}" : null,
            $mantenimiento->autorizo ? "Autorizó: {$mantenimiento->autorizo}" : null,
        ])));

        self::guardarBloqueCalendario([
            'sucursal_id'  => $mantenimiento->sucursal_id ?? null,
            'titulo'       => "[MNT-{$mantenimiento->id}] {$titulo}",
            'resumen'      => $resumen,
            'color'        => $mantenimiento->estado_color ?? '#ea580c',
            'fecha_inicio' => "{$fechaIni} {$horaIni}",
            'fecha_fin'    => "{$fechaFin} {$horaFin}",
            'origen_tipo'  => 'mantenimiento',
            'origen_id'    => $mantenimiento->id,
            'origen_url'   => route('mantenimiento.index', [], false),
        ], $deptoId);
    }

    /**
     * Sincroniza una actividad de Intendencia en el calendario.
     */
    public static function sincronizarIntendencia($actividad): void
    {
        self::eliminarPorOrigen('intendencia', $actividad->id);

        if (!$actividad->activo) {
            return;
        }

        $deptoId = Schema::hasTable('departamentos')
            ? DB::table('departamentos')->where('nombre', 'like', '%Intend%')->value('id')
            : null;

        $horaIni = $actividad->hora_inicio ? substr($actividad->hora_inicio, 0, 5) . ':00' : '08:00:00';
        $horaFin = $actividad->hora_fin ? substr($actividad->hora_fin, 0, 5) . ':00' : '09:00:00';

        $lugar = $actividad->lugar ?: ($actividad->zona?->nombre ?? '');
        $resumen = trim(implode("\n", array_filter([
            $actividad->categoria ? "Área: {$actividad->categoria}" : null,
            $lugar ? "Lugar: {$lugar}" : null,
            $actividad->responsable?->name ? "Responsable: {$actividad->responsable->name}" : null,
            $actividad->herramientas ? "Herramientas: {$actividad->herramientas}" : null,
            $actividad->observaciones ? "Obs: {$actividad->observaciones}" : null,
            $actividad->prioridad ? "Prioridad: {$actividad->prioridad}" : null,
        ])));

        $color = $actividad->completado
            ? '#16a34a' // verde si ya está listo
            : ($actividad->prioridad === 'URGENTE' ? '#dc2626' : '#0284c7');

        // Caso 1: Tiene fecha específica
        if (!empty($actividad->fecha)) {
            $fecha = $actividad->fecha->format('Y-m-d');
            self::guardarBloqueCalendario([
                'sucursal_id'  => $actividad->sucursal_id ?? null,
                'titulo'       => "[INT-{$actividad->id}] {$actividad->actividad}",
                'resumen'      => $resumen,
                'color'        => $color,
                'fecha_inicio' => "{$fecha} {$horaIni}",
                'fecha_fin'    => "{$fecha} {$horaFin}",
                'origen_tipo'  => 'intendencia',
                'origen_id'    => $actividad->id,
                'origen_url'   => route('intendencia.index', [], false),
            ], $deptoId);

            return;
        }

        // Caso 2: Tiene días de la semana recurrentes (genera los de la semana actual)
        $dias = is_array($actividad->dias_semana) ? $actividad->dias_semana : [];
        if (empty($dias)) {
            return;
        }

        $mapaDias = [
            'LUN' => 0,
            'MAR' => 1,
            'MIE' => 2,
            'JUE' => 3,
            'VIE' => 4,
            'SAB' => 5,
        ];

        $lunesActual = now()->startOfWeek(\Carbon\Carbon::MONDAY);

        foreach ($dias as $diaKey) {
            if (!isset($mapaDias[$diaKey])) {
                continue;
            }
            $fecha = $lunesActual->copy()->addDays($mapaDias[$diaKey])->format('Y-m-d');

            self::guardarBloqueCalendario([
                'sucursal_id'  => $actividad->sucursal_id ?? null,
                'titulo'       => "[INT-{$actividad->id}] {$actividad->actividad}",
                'resumen'      => $resumen,
                'color'        => $color,
                'fecha_inicio' => "{$fecha} {$horaIni}",
                'fecha_fin'    => "{$fecha} {$horaFin}",
                'origen_tipo'  => 'intendencia',
                'origen_id'    => $actividad->id,
                'origen_url'   => route('intendencia.index', [], false),
            ], $deptoId);
        }
    }

    /**
     * Sincroniza una Orden de Servicio en el calendario bajo "Servicios"
     * y la asigna al usuario responsable mediante .
     */
    public static function sincronizarOrdenServicio($orden): void
    {
        $folio = $orden->folio ?? "OS-{$orden->id}";
        self::eliminarPorOrigen('orden_servicio', $orden->id, $folio);

        if (in_array(strtolower($orden->estatus ?? ''), ['cancelada', 'cancelado']) || empty($orden->fecha)) {
            return;
        }

        $deptoId = Schema::hasTable('departamentos')
            ? DB::table('departamentos')->where('nombre', 'like', '%Servicio%')->value('id')
            : null;

        $orden->loadMissing(['cliente', 'usuarioAsignado']);

        $fecha = $orden->fecha instanceof \Carbon\CarbonInterface
            ? $orden->fecha->format('Y-m-d')
            : \Carbon\Carbon::parse($orden->fecha)->format('Y-m-d');

        $horaIni = !empty($orden->hora_inicio)
            ? substr((string) $orden->hora_inicio, 0, 5) . ':00'
            : '09:00:00';

        $fechaInicio = "{$fecha} {$horaIni}";
        $fechaFin = \Carbon\Carbon::parse($fechaInicio)->addHour()->format('Y-m-d H:i:s');

        $clienteNombre = $orden->cliente?->nombre_comercial
            ?? $orden->cliente?->razon_social
            ?? $orden->cliente?->nombre
            ?? '';

        $color = match ($orden->estatus) {
            'Completado', 'Entregado' => '#16a34a',
            'En Reparación'           => '#4f46e5',
            'En Diagnóstico'          => '#0284c7',
            default                   => '#d97706', // Pendiente
        };

        $titulo = "[{$folio}] SERVICIO"
            . (!empty($orden->evento) ? " - {$orden->evento}" : ($clienteNombre ? " - {$clienteNombre}" : ''));

        $resumen = trim(implode("\n", array_filter([
            "Orden de Servicio: {$folio}",
            $clienteNombre ? "Cliente: {$clienteNombre}" : null,
            !empty($orden->evento) ? "Evento: {$orden->evento}" : null,
            $orden->usuarioAsignado?->name ? "Asignado a: {$orden->usuarioAsignado->name}" : null,
            !empty($orden->estatus) ? "Estatus: {$orden->estatus}" : null,
            'Horario: ' . substr($horaIni, 0, 5) . ' - ' . substr($fechaFin, 11, 5),
        ])));

        self::guardarBloqueCalendario([
            'sucursal_id'     => $orden->sucursal_id ?? null,
            'titulo'          => $titulo,
            'resumen'         => $resumen,
            'color'           => $color,
            'fecha_inicio'    => $fechaInicio,
            'fecha_fin'       => $fechaFin,
            'destinatario_id' => $orden->user_id,
            'origen_tipo'     => 'orden_servicio',
            'origen_id'       => $orden->id,
            'origen_url'      => route('servicios.index', [], false),
        ], $deptoId);
    }

    public static function eliminarOrdenServicio($orden): void
    {
        $folio = $orden->folio ?? "OS-{$orden->id}";
        self::eliminarPorOrigen('orden_servicio', $orden->id, $folio);
    }

    /**
     * Sincroniza una Capacitación en el calendario creando un evento
     * para cada usuario etiquetado (destinatario_id).
     */
    public static function sincronizarCapacitacion($capacitacion): void
    {
        $folio = $capacitacion->folio ?? "CAP-{$capacitacion->id}";
        self::eliminarPorOrigen('capacitacion', $capacitacion->id, $folio);

        if (strtolower($capacitacion->estatus ?? '') === 'cancelado' || empty($capacitacion->fecha)) {
            return;
        }

        $deptoId = $capacitacion->departamento_id
            ?? (Schema::hasTable('departamentos')
                ? DB::table('departamentos')->where('nombre', 'like', '%Capacit%')->value('id')
                    ?? DB::table('departamentos')->where('nombre', 'like', '%RH%')->value('id')
                : null);

        $capacitacion->loadMissing(['departamento', 'usuarios']);


        $fecha = $capacitacion->fecha instanceof \Carbon\CarbonInterface
            ? $capacitacion->fecha->format('Y-m-d')
            : \Carbon\Carbon::parse($capacitacion->fecha)->format('Y-m-d');

        $horaIni = !empty($capacitacion->horario)
            ? substr((string) $capacitacion->horario, 0, 5) . ':00'
            : '09:00:00';

        $fechaInicio = "{$fecha} {$horaIni}";
        $fechaFin = \Carbon\Carbon::parse($fechaInicio)->addHours(2)->format('Y-m-d H:i:s');

        $color = match ($capacitacion->estatus) {
            'Completado' => '#16a34a',
            'En Curso'   => '#4f46e5',
            'Espera'     => '#d97706',
            default      => '#0284c7', // Programado
        };

        $titulo = "[{$folio}] CAPACITACIÓN - {$capacitacion->nombre_curso}";

        $resumenBase = array_filter([
            "Capacitación: {$folio}",
            $capacitacion->departamento?->nombre ? "Departamento: {$capacitacion->departamento->nombre}" : null,
            $capacitacion->instructor ? "Instructor: {$capacitacion->instructor}" : null,
            $capacitacion->lugar ? "Lugar: {$capacitacion->lugar}" : null,
            $capacitacion->duracion ? "Duración: {$capacitacion->duracion}" : null,
            "Estatus: {$capacitacion->estatus}",
        ]);

        // Si no hay usuarios etiquetados, crea un bloque general
        $destinatarios = $capacitacion->usuarios->isNotEmpty()
            ? $capacitacion->usuarios
            : collect([null]);

        foreach ($destinatarios as $usuario) {
            $lineas = $resumenBase;
            if ($usuario) {
                $lineas[] = "Participante: {$usuario->name}";
            }

            self::guardarBloqueCalendario([
                'sucursal_id'     => $capacitacion->sucursal_id ?? null,
                'titulo'          => $titulo,
                'resumen'         => trim(implode("\n", $lineas)),
                'color'           => $color,
                'fecha_inicio'    => $fechaInicio,
                'fecha_fin'       => $fechaFin,
                'destinatario_id' => $usuario?->id,
                'origen_tipo'     => 'capacitacion',
                'origen_id'       => $capacitacion->id,
                'origen_url'      => route('capacitaciones.index', [], false),
            ], $deptoId);
        }
    }

    public static function eliminarCapacitacion($capacitacion): void
    {
        $folio = $capacitacion->folio ?? "CAP-{$capacitacion->id}";
        self::eliminarPorOrigen('capacitacion', $capacitacion->id, $folio);
    }

    /**
     * Sincroniza una Asignación de Evento a Técnico en el calendario bajo "Técnicos"
     * y la asigna al técnico mediante destinatario_id para que aparezca en su calendario.
     */
    public static function sincronizarTecnicoEvento($asignacion): void
    {
        $folio = $asignacion->contrato ?: "TEC-{$asignacion->id}";
        self::eliminarPorOrigen('tecnico_evento', $asignacion->id, $folio);

        if (strtolower($asignacion->estatus_pago ?? '') === 'cancelado' || empty($asignacion->fecha_inicio)) {
            return;
        }

        $deptoId = Schema::hasTable('departamentos')
            ? DB::table('departamentos')
                ->where(function ($q) {
                    $q->where('nombre', 'like', '%Técn%')
                      ->orWhere('nombre', 'like', '%Tecn%');
                })
                ->value('id')
            : null;

        $asignacion->loadMissing(['tecnico', 'categoria']);

        $fechaIni = $asignacion->fecha_inicio instanceof \Carbon\CarbonInterface
            ? $asignacion->fecha_inicio->format('Y-m-d')
            : \Carbon\Carbon::parse($asignacion->fecha_inicio)->format('Y-m-d');

        $fechaFin = !empty($asignacion->fecha_fin)
            ? ($asignacion->fecha_fin instanceof \Carbon\CarbonInterface
                ? $asignacion->fecha_fin->format('Y-m-d')
                : \Carbon\Carbon::parse($asignacion->fecha_fin)->format('Y-m-d'))
            : $fechaIni;

        $horaIni = !empty($asignacion->hora_inicio)
            ? substr((string) $asignacion->hora_inicio, 0, 5) . ':00'
            : '09:00:00';

        $horaFin = !empty($asignacion->hora_fin)
            ? substr((string) $asignacion->hora_fin, 0, 5) . ':00'
            : '18:00:00';

        $color = match ($asignacion->estatus_pago) {
            'Aprobado' => '#16a34a',
            default    => '#0284c7', // Pendiente
        };

        $titulo = "[{$folio}] TÉCNICO - {$asignacion->evento}";

        $resumen = trim(implode("\n", array_filter([
            "Evento: {$asignacion->evento}",
            $asignacion->contrato ? "Contrato: {$asignacion->contrato}" : null,
            $asignacion->tecnico?->name ? "Técnico: {$asignacion->tecnico->name}" : null,
            $asignacion->categoria?->nombre ? "Categoría: {$asignacion->categoria->nombre}" : null,
            $asignacion->actividad ? "Actividad: {$asignacion->actividad}" : null,
            "Estatus pago: {$asignacion->estatus_pago}",
            'Horario: ' . substr($horaIni, 0, 5) . ' - ' . substr($horaFin, 0, 5),
        ])));

        self::guardarBloqueCalendario([
            'sucursal_id'     => $asignacion->sucursal_id ?? null,
            'titulo'          => $titulo,
            'resumen'         => $resumen,
            'color'           => $color,
            'fecha_inicio'    => "{$fechaIni} {$horaIni}",
            'fecha_fin'       => "{$fechaFin} {$horaFin}",
            'destinatario_id' => $asignacion->user_id,
            'origen_tipo'     => 'tecnico_evento',
            'origen_id'       => $asignacion->id,
            'origen_url'      => route('tecnicos.index', [], false),
        ], $deptoId);
    }

    public static function eliminarTecnicoEvento($asignacion): void
    {
        $folio = $asignacion->contrato ?: "TEC-{$asignacion->id}";
        self::eliminarPorOrigen('tecnico_evento', $asignacion->id, $folio);
    }

    public static function sincronizarTransporteMantenimiento($mant): void
    {
        $folio = "MANT-TRA-{$mant->id}";
        self::eliminarPorOrigen('transporte_mantenimiento', $mant->id, $folio);

        if (strtolower($mant->estatus ?? '') === 'cancelado' || empty($mant->fecha_inicio)) {
            return;
        }

        $deptoId = Schema::hasTable('departamentos')
            ? DB::table('departamentos')->where('nombre', 'like', '%Transporte%')->value('id')
            : null;

        $mant->loadMissing(['vehiculo', 'responsable']);

        $fechaIni = $mant->fecha_inicio instanceof \Carbon\CarbonInterface
            ? $mant->fecha_inicio->format('Y-m-d')
            : \Carbon\Carbon::parse($mant->fecha_inicio)->format('Y-m-d');
        $fechaFin = !empty($mant->fecha_fin)
            ? ($mant->fecha_fin instanceof \Carbon\CarbonInterface
                ? $mant->fecha_fin->format('Y-m-d')
                : \Carbon\Carbon::parse($mant->fecha_fin)->format('Y-m-d'))
            : $fechaIni;

        $horaIni = !empty($mant->hora_inicio) ? substr((string) $mant->hora_inicio, 0, 5) . ':00' : '09:00:00';
        $horaFin = !empty($mant->hora_fin) ? substr((string) $mant->hora_fin, 0, 5) . ':00' : '18:00:00';

        $placa = $mant->vehiculo?->pla_tra ?: 'Unidad';
        $color = match ($mant->estatus) {
            'Realizado' => '#16a34a',
            default     => '#ea580c',
        };

        self::guardarBloqueCalendario([
            'sucursal_id'     => $mant->sucursal_id ?? null,
            'titulo'          => "[{$folio}] MANT. {$placa} - {$mant->actividad}",
            'resumen'         => trim(implode("\n", array_filter([
                "Unidad: {$placa}",
                $mant->tipo ? "Tipo: {$mant->tipo}" : null,
                "Actividad: {$mant->actividad}",
                $mant->responsable?->name ? "Responsable: {$mant->responsable->name}" : null,
                "Estatus: {$mant->estatus}",
                $mant->notas ? "Notas: {$mant->notas}" : null,
                $mant->proveedor ? "Proveedor: {$mant->proveedor}" : null,
            ]))),
            'color'           => $color,
            'fecha_inicio'    => "{$fechaIni} {$horaIni}",
            'fecha_fin'       => "{$fechaFin} {$horaFin}",
            'destinatario_id' => $mant->user_id,
            'origen_tipo'     => 'transporte_mantenimiento',
            'origen_id'       => $mant->id,
            'origen_url'      => route('transporte.index', ['tab' => 'mantenimiento'], false),
        ], $deptoId);
    }

    public static function eliminarTransporteMantenimiento($mant): void
    {
        self::eliminarPorOrigen('transporte_mantenimiento', $mant->id, "MANT-TRA-{$mant->id}");
    }
}