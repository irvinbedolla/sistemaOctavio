<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class DireccionController extends Controller
{
    public function index(Request $request)
    {
        $inicio = $request->query('fecha_inicio', now()->startOfMonth()->toDateString());
        $fin = $request->query('fecha_fin', now()->toDateString());
        $sucursalId = $request->query('sucursal_id', session('sucursal_activa_id') ?? '');
        $tab = $request->query('tab', 'resumen');

        $sucursales = Schema::hasTable('sucursales')
            ? DB::table('sucursales')->select('id', 'nombre')->orderBy('nombre')->get()
            : collect();

        // --- Auxiliar para sumar columnas con filtros seguros ---
        $sumarTabla = function (string $tabla, string $columnaMonto, ?string $columnaFecha = 'created_at', array $where = []) use ($inicio, $fin, $sucursalId) {
            if (!Schema::hasTable($tabla) || !Schema::hasColumn($tabla, $columnaMonto)) {
                return 0.0;
            }
            $q = DB::table($tabla);
            if (Schema::hasColumn($tabla, 'deleted_at')) {
                $q->whereNull('deleted_at');
            }
            if ($sucursalId && Schema::hasColumn($tabla, 'sucursal_id')) {
                $q->where('sucursal_id', $sucursalId);
            }
            if ($columnaFecha && Schema::hasColumn($tabla, $columnaFecha)) {
                $q->whereBetween(DB::raw("DATE($columnaFecha)"), [$inicio, $fin]);
            }
            foreach ($where as $col => $val) {
                if (Schema::hasColumn($tabla, $col)) {
                    $q->where($col, $val);
                }
            }
            return (float) $q->sum($columnaMonto);
        };

        $contarTabla = function (string $tabla, ?string $columnaFecha = 'created_at', array $where = []) use ($inicio, $fin, $sucursalId) {
            if (!Schema::hasTable($tabla)) {
                return 0;
            }
            $q = DB::table($tabla);
            if (Schema::hasColumn($tabla, 'deleted_at')) {
                $q->whereNull('deleted_at');
            }
            if ($sucursalId && Schema::hasColumn($tabla, 'sucursal_id')) {
                $q->where('sucursal_id', $sucursalId);
            }
            if ($columnaFecha && Schema::hasColumn($tabla, $columnaFecha)) {
                $q->whereBetween(DB::raw("DATE($columnaFecha)"), [$inicio, $fin]);
            }
            foreach ($where as $col => $val) {
                if (Schema::hasColumn($tabla, $col)) {
                    $q->where($col, $val);
                }
            }
            return (int) $q->count();
        };

        // --- KPIs Generales ---
        $totalRentas = $sumarTabla('rentas', 'total', 'created_at');
        $cantRentas = $contarTabla('rentas', 'created_at');
        $totalVentas = $sumarTabla('ventas', 'total', 'created_at');
        $cantVentas = $contarTabla('ventas', 'created_at');
        $totalCompras = $sumarTabla('compras', 'total', 'created_at');
        $mantTransporteCosto = $sumarTabla('transporte_mantenimientos', 'costo', 'fecha_inicio');
        $mantTransporteCant = $contarTabla('transporte_mantenimientos', 'fecha_inicio');
        $destinosCosto = $sumarTabla('transporte_bitacora_destinos', 'costo', 'fecha');
        $destinosCant = $contarTabla('transporte_bitacora_destinos', 'fecha');
        $vehiculosActivos = $contarTabla('transporte_vehiculos', null);
        $capacitacionesCant = $contarTabla('capacitaciones', 'created_at');
        $empleadosCant = Schema::hasTable('empleados') ? $contarTabla('empleados', null) : $contarTabla('users', null);

        $ingresos = $totalRentas + $totalVentas;
        $egresos = $totalCompras + $mantTransporteCosto + $destinosCosto;

        // --- Detalle Transporte ---
        $mantenimientos = [];
        if (Schema::hasTable('transporte_mantenimientos')) {
            $qMant = DB::table('transporte_mantenimientos as m')
                ->leftJoin('transporte_vehiculos as v', 'v.id', '=', 'm.vehiculo_id')
                ->whereNull('m.deleted_at')
                ->whereBetween(DB::raw('DATE(m.fecha_inicio)'), [$inicio, $fin]);
            if ($sucursalId && Schema::hasColumn('transporte_mantenimientos', 'sucursal_id')) {
                $qMant->where('m.sucursal_id', $sucursalId);
            }
            $mantenimientos = $qMant->select(
                'm.id',
                DB::raw("COALESCE(v.pla_tra, 'Sin placa') as unidad"),
                'm.tipo',
                'm.proveedor',
                'm.actividad',
                'm.fecha_inicio',
                'm.costo',
                'm.estatus'
            )->orderByDesc('m.fecha_inicio')->limit(50)->get();
        }

        // --- Detalle Técnicos ---
        $tecnicosResumen = [
            'total_asignaciones' => $contarTabla('tecnico_evento_asignaciones', 'created_at'),
            'monto_total'        => $sumarTabla('tecnico_evento_asignaciones', 'pago_total', 'created_at'),
        ];
        if (Schema::hasTable('tecnico_evento_asignaciones') && Schema::hasColumn('tecnico_evento_asignaciones', 'monto')) {
            $tecnicosResumen['monto_total'] = $sumarTabla('tecnico_evento_asignaciones', 'monto', 'created_at');
        }

        // --- Detalle Ventas y Rentas ---
        $rentasLista = [];
        if (Schema::hasTable('rentas')) {
            $qR = DB::table('rentas')->whereBetween(DB::raw('DATE(created_at)'), [$inicio, $fin]);
            if (Schema::hasColumn('rentas', 'deleted_at')) $qR->whereNull('deleted_at');
            if ($sucursalId && Schema::hasColumn('rentas', 'sucursal_id')) $qR->where('sucursal_id', $sucursalId);
            $rentasLista = $qR->orderByDesc('id')->limit(30)->get();
        }

        $ventasLista = [];
        if (Schema::hasTable('ventas')) {
            $qV = DB::table('ventas')->whereBetween(DB::raw('DATE(created_at)'), [$inicio, $fin]);
            if (Schema::hasColumn('ventas', 'deleted_at')) $qV->whereNull('deleted_at');
            if ($sucursalId && Schema::hasColumn('ventas', 'sucursal_id')) $qV->where('sucursal_id', $sucursalId);
            $ventasLista = $qV->orderByDesc('id')->limit(30)->get();
        }

        return Inertia::render('Direccion/Index', [
            'tabInicial' => $tab,
            'filtros' => [
                'fecha_inicio' => $inicio,
                'fecha_fin'    => $fin,
                'sucursal_id'  => (string) $sucursalId,
            ],
            'sucursales' => $sucursales,
            'kpis' => [
                'ingresos'             => $ingresos,
                'egresos'              => $egresos,
                'utilidad'             => $ingresos - $egresos,
                'total_rentas'         => $totalRentas,
                'cant_rentas'          => $cantRentas,
                'total_ventas'         => $totalVentas,
                'cant_ventas'          => $cantVentas,
                'total_compras'        => $totalCompras,
                'mant_transporte_costo'=> $mantTransporteCosto,
                'mant_transporte_cant' => $mantTransporteCant,
                'destinos_costo'       => $destinosCosto,
                'destinos_cant'        => $destinosCant,
                'vehiculos_activos'    => $vehiculosActivos,
                'capacitaciones_cant'  => $capacitacionesCant,
                'empleados_cant'       => $empleadosCant,
            ],
            'mantenimientos'  => $mantenimientos,
            'tecnicosResumen' => $tecnicosResumen,
            'rentasLista'     => $rentasLista,
            'ventasLista'     => $ventasLista,
        ]);
    }
}