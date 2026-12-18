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
            'destinatario_id' => null,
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
}