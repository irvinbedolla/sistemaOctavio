<?php

namespace App\Http\Controllers;

use App\Models\Compra;
use App\Models\Venta;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class ContabilidadController extends Controller
{
    private function obtenerDatosIngresos(Request $request): array
    {
        $desde   = $request->input('desde', now()->startOfYear()->format('Y-m-d'));
        $hasta   = $request->input('hasta', now()->endOfMonth()->format('Y-m-d'));
        $estatus = $request->input('estatus', 'todos');
        $origen  = $request->input('origen', 'todos');

        $registros = collect();

        // 1. Contratos de Ventas
        if (($origen === 'todos' || $origen === 'Venta') && Schema::hasTable('ventas')) {
            $ventas = Venta::with(['cliente', 'bancoCobro'])
                ->whereNotNull('contrato_folio')
                ->whereDate('fecha', '>=', $desde)
                ->whereDate('fecha', '<=', $hasta)
                ->orderByDesc('id')
                ->get();

            foreach ($ventas as $v) {
                $est = strtolower($v->estatus_cobro ?: 'pendiente');
                if ($estatus !== 'todos' && $est !== $estatus) {
                    continue;
                }

                $tieneFactura = !empty($v->factura_folio);
                $importe      = (float) ($v->importe ?: $v->subtotal);
                $iva          = $tieneFactura ? (float) $v->iva : 0.0;
                $total        = $tieneFactura ? (float) $v->total : $importe;

                $registros->push([
                    'uid'            => "v-{$v->id}",
                    'origen'         => 'Venta',
                    'contrato'       => $v->contrato_folio ?: $v->folio,
                    'fecha_contrato' => $v->contrato_generado_at?->format('Y-m-d H:i')
                        ?? ($v->fecha?->format('Y-m-d') ?? ''),
                    'factura'        => $v->factura_folio ?? '',
                    'fecha_factura'  => $v->fecha_factura ?? '',
                    'fecha_pago'     => $v->fecha_pago ?? '',
                    'cliente'        => $v->cliente?->nombre ?? 'Sin cliente',
                    'banco'          => $v->bancoCobro?->nombre ?? '',
                    'importe'        => $importe,
                    'iva'            => $iva,
                    'total'          => $total,
                    'estatus'        => $est,
                ]);
            }
        }

        // 2. Contratos de Rentas
        $modeloRenta = class_exists(\App\Models\Renta::class) ? \App\Models\Renta::class : null;
        if (($origen === 'todos' || $origen === 'Renta') && $modeloRenta && Schema::hasTable((new $modeloRenta)->getTable())) {
            $tablaRenta = (new $modeloRenta)->getTable();
            $queryRentas = $modeloRenta::with('cliente');

            if (Schema::hasColumn($tablaRenta, 'contrato_folio')) {
                $queryRentas->whereNotNull('contrato_folio');
            }
            $colFechaRenta = Schema::hasColumn($tablaRenta, 'fecha_inicio') ? 'fecha_inicio' : 'created_at';
            $queryRentas->whereDate($colFechaRenta, '>=', $desde)
                        ->whereDate($colFechaRenta, '<=', $hasta);

            foreach ($queryRentas->orderByDesc('id')->get() as $r) {
                $est = strtolower($r->estatus_cobro ?: 'pendiente');
                if ($estatus !== 'todos' && $est !== $estatus) {
                    continue;
                }

                $tieneFactura = !empty($r->factura_folio);
                $importe      = (float) ($r->importe ?? $r->subtotal ?? 0);
                $iva          = $tieneFactura ? (float) ($r->iva ?? 0) : 0.0;
                $total        = $tieneFactura ? (float) ($r->total ?? 0) : $importe;

                $registros->push([
                    'uid'            => "r-{$r->id}",
                    'origen'         => 'Renta',
                    'contrato'       => $r->contrato_folio ?? $r->folio ?? "RTA-{$r->id}",
                    'fecha_contrato' => $r->contrato_generado_at?->format('Y-m-d H:i')
                        ?? ($r->fecha_inicio ?? $r->created_at?->format('Y-m-d') ?? ''),
                    'factura'        => $r->factura_folio ?? '',
                    'fecha_factura'  => $r->fecha_factura ?? '',
                    'fecha_pago'     => $r->fecha_pago ?? '',
                    'cliente'        => $r->cliente?->nombre ?? 'Sin cliente',
                    'banco'          => '',
                    'importe'        => $importe,
                    'iva'            => $iva,
                    'total'          => $total,
                    'estatus'        => $est,
                ]);
            }
        }

        $pagadas = $registros->where('estatus', 'pagada');

        return [
            'registros' => $registros->values(),
            'filtros'   => [
                'desde'   => $desde,
                'hasta'   => $hasta,
                'estatus' => $estatus,
                'origen'  => $origen,
            ],
            'totales' => [
                'importe_pagado' => round($pagadas->sum('importe'), 2),
                'iva_pagado'     => round($pagadas->sum('iva'), 2),
                'total_pagado'   => round($pagadas->sum('total'), 2),
                'por_cobrar'     => round($registros->whereIn('estatus', ['pendiente', 'vencida'])->sum('total'), 2),
            ],
        ];
    }

    public function ingresos(Request $request)
    {
        return Inertia::render('Contabilidad/Ingresos', $this->obtenerDatosIngresos($request));
    }

    public function ingresosPdf(Request $request)
    {
        $data = $this->obtenerDatosIngresos($request);
        $pdf  = Pdf::loadView('pdf.contabilidad-ingresos', $data)->setPaper('letter', 'landscape');
        return $pdf->stream("Contabilidad-Ingresos-{$data['filtros']['desde']}-a-{$data['filtros']['hasta']}.pdf");
    }

    private function obtenerDatosEgresos(Request $request): array
    {
        $desde   = $request->input('desde', now()->startOfYear()->format('Y-m-d'));
        $hasta   = $request->input('hasta', now()->endOfMonth()->format('Y-m-d'));
        $estatus = $request->input('estatus', 'todos');
        $origen  = $request->input('origen', 'todos');

        $query = Compra::with(['proveedor', 'banco'])
            ->whereDate('fecha', '>=', $desde)
            ->whereDate('fecha', '<=', $hasta)
            ->orderByDesc('id');

        if ($origen !== 'todos') {
            $query->whereRaw('LOWER(tipo) = ?', [strtolower($origen)]);
        }

        $registros = collect();

        foreach ($query->get() as $c) {
            $est = strtolower($c->estatus_pago ?: 'pendiente');
            if ($estatus !== 'todos' && $est !== $estatus) {
                continue;
            }

            $tieneFactura = !empty($c->factura);
            $subtotal     = (float) ($c->importe ?: $c->subtotal_1);
            $iva          = $tieneFactura ? (float) $c->iva : 0.0;
            $total        = $tieneFactura ? (float) $c->total : $subtotal;
            $saldo        = in_array($est, ['pendiente', 'vencida']) ? $total : 0.0;

            $tipoEtiqueta = match (strtolower((string) $c->tipo)) {
                'internacional', 'ci' => 'Internacional',
                default               => 'Nacional',
            };

            $registros->push([
                'uid'          => "oc-{$c->id}",
                'tipo'         => $tipoEtiqueta,
                'folio'        => $c->folio ?: "OC-{$c->id}",
                'fecha_compra' => $c->fecha?->format('Y-m-d') ?? '',
                'factura'      => $c->factura ?? '',
                'fecha_pago'   => $c->fecha_pago?->format('Y-m-d') ?? '',
                'proveedor'    => $c->proveedor?->nombre ?? $c->proveedor?->razon_social ?? 'Sin proveedor',
                'banco'        => $c->banco?->nombre ?? '',
                'moneda'       => $c->moneda ?: 'MXN',
                'subtotal'     => $subtotal,
                'iva'          => $iva,
                'total'        => $total,
                'estatus'      => $est,
                'saldo'        => $saldo,
            ]);
        }

        $pagadas = $registros->where('estatus', 'pagada');

        return [
            'registros' => $registros->values(),
            'filtros'   => [
                'desde'   => $desde,
                'hasta'   => $hasta,
                'estatus' => $estatus,
                'origen'  => $origen,
            ],
            'totales' => [
                'subtotal_pagado' => round($pagadas->sum('subtotal'), 2),
                'iva_pagado'      => round($pagadas->sum('iva'), 2),
                'total_pagado'    => round($pagadas->sum('total'), 2),
                'saldo_pendiente' => round($registros->sum('saldo'), 2),
            ],
        ];
    }

    public function egresos(Request $request)
    {
        return Inertia::render('Contabilidad/Egresos', $this->obtenerDatosEgresos($request));
    }

    public function egresosPdf(Request $request)
    {
        $data = $this->obtenerDatosEgresos($request);
        $pdf  = Pdf::loadView('pdf.contabilidad-egresos', $data)->setPaper('letter', 'landscape');
        return $pdf->stream("Contabilidad-Egresos-{$data['filtros']['desde']}-a-{$data['filtros']['hasta']}.pdf");
    }

    private function obtenerDatosConcentrado(Request $request): array
    {
        $anio = (int) $request->input('anio', now()->year);
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $nombresMeses = [
            1  => 'ENERO',
            2  => 'FEBRERO',
            3  => 'MARZO',
            4  => 'ABRIL',
            5  => 'MAYO',
            6  => 'JUNIO',
            7  => 'JULIO',
            8  => 'AGOSTO',
            9  => 'SEPTIEMBRE',
            10 => 'OCTUBRE',
            11 => 'NOVIEMBRE',
            12 => 'DICIEMBRE',
        ];

        // Registros manuales guardados de retenciones e ISR
        $manualesQuery = DB::table('contabilidad_impuestos_mensuales')->where('anio', $anio);
        if ($sucursalActivaId) {
            $manualesQuery->where('sucursal_id', $sucursalActivaId);
        } else {
            $manualesQuery->whereNull('sucursal_id');
        }
        $manuales = $manualesQuery->get()->keyBy('mes');

        $filas = [];

        foreach ($nombresMeses as $mesNum => $mesNombre) {
            // 1. IVA Trasladado (Ventas y Rentas PAGADAS en el mes con factura)
            $ivaVentas = 0.0;
            if (Schema::hasTable('ventas') && Schema::hasColumn('ventas', 'estatus_cobro')) {
                $ivaVentas = (float) Venta::where('estatus_cobro', 'pagada')
                    ->whereNotNull('factura_folio')
                    ->where('factura_folio', '!=', '')
                    ->whereYear('fecha_pago', $anio)
                    ->whereMonth('fecha_pago', $mesNum)
                    ->sum('iva');
            }

            $ivaRentas = 0.0;
            $modeloRenta = class_exists(\App\Models\Renta::class) ? \App\Models\Renta::class : null;
            if ($modeloRenta && Schema::hasTable((new $modeloRenta)->getTable())) {
                $tablaRenta = (new $modeloRenta)->getTable();
                if (Schema::hasColumn($tablaRenta, 'estatus_cobro') && Schema::hasColumn($tablaRenta, 'fecha_pago')) {
                    $ivaRentas = (float) $modeloRenta::where('estatus_cobro', 'pagada')
                        ->whereNotNull('factura_folio')
                        ->where('factura_folio', '!=', '')
                        ->whereYear('fecha_pago', $anio)
                        ->whereMonth('fecha_pago', $mesNum)
                        ->sum('iva');
                }
            }

            $ivaTrasladado = round($ivaVentas + $ivaRentas, 2);

            // 2. IVA Acreditable (Compras Nacionales e Internacionales PAGADAS en el mes con factura)
            $ivaAcreditable = round((float) Compra::whereRaw("LOWER(TRIM(estatus_pago)) IN ('pagada', 'pagado')")
                ->whereNotNull('factura')
                ->where('factura', '!=', '')
                ->whereYear('fecha_pago', $anio)
                ->whereMonth('fecha_pago', $mesNum)
                ->sum('iva'), 2);

            // Diferencia neta de IVA (positivo = IVA por pagar al SAT; negativo = saldo a favor)
            $ivaNeto = round($ivaTrasladado - $ivaAcreditable, 2);

            $regManual   = $manuales->get($mesNum);
            $isrRetenido = (float) ($regManual->isr_retenido ?? 0);
            $isrSueldos  = (float) ($regManual->isr_sueldos ?? 0);
            $ivaRetenido = (float) ($regManual->iva_retenido ?? 0);
            $isrCausado  = (float) ($regManual->isr_causado ?? 0);

            $filas[] = [
                'mes'             => $mesNum,
                'mes_nombre'      => $mesNombre,
                'iva_trasladado'  => $ivaTrasladado,
                'iva_acreditable' => $ivaAcreditable,
                'iva_neto'        => $ivaNeto,
                'isr_retenido'    => $isrRetenido,
                'isr_sueldos'     => $isrSueldos,
                'iva_retenido'    => $ivaRetenido,
                'isr_causado'     => $isrCausado,
                'notas'           => $regManual->notas ?? '',
            ];
        }

        $coleccion = collect($filas);

        return [
            'anio'    => $anio,
            'filas'   => $filas,
            'totales' => [
                'iva_trasladado'  => round($coleccion->sum('iva_trasladado'), 2),
                'iva_acreditable' => round($coleccion->sum('iva_acreditable'), 2),
                'iva_neto'        => round($coleccion->sum('iva_neto'), 2),
                'isr_retenido'    => round($coleccion->sum('isr_retenido'), 2),
                'isr_sueldos'     => round($coleccion->sum('isr_sueldos'), 2),
                'iva_retenido'    => round($coleccion->sum('iva_retenido'), 2),
                'isr_causado'     => round($coleccion->sum('isr_causado'), 2),
            ],
        ];
    }

    public function concentrado(Request $request)
    {
        return Inertia::render('Contabilidad/ConcentradoIvaIsr', $this->obtenerDatosConcentrado($request));
    }

    public function guardarConcentradoMes(Request $request)
    {
        $validated = $request->validate([
            'anio'         => 'required|integer|min:2015|max:2100',
            'mes'          => 'required|integer|min:1|max:12',
            'isr_retenido' => 'nullable|numeric|min:0',
            'isr_sueldos'  => 'nullable|numeric|min:0',
            'iva_retenido' => 'nullable|numeric|min:0',
            'isr_causado'  => 'nullable|numeric|min:0',
            'notas'        => 'nullable|string|max:500',
        ]);

        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $condiciones = [
            'sucursal_id' => $sucursalActivaId ?: null,
            'anio'        => (int) $validated['anio'],
            'mes'         => (int) $validated['mes'],
        ];

        $existente = DB::table('contabilidad_impuestos_mensuales')->where($condiciones)->first();

        $payload = [
            'isr_retenido' => (float) ($validated['isr_retenido'] ?? 0),
            'isr_sueldos'  => (float) ($validated['isr_sueldos'] ?? 0),
            'iva_retenido' => (float) ($validated['iva_retenido'] ?? 0),
            'isr_causado'  => (float) ($validated['isr_causado'] ?? 0),
            'notas'        => $validated['notas'] ?? null,
            'updated_at'   => now(),
        ];

        if ($existente) {
            DB::table('contabilidad_impuestos_mensuales')->where('id', $existente->id)->update($payload);
        } else {
            DB::table('contabilidad_impuestos_mensuales')->insert(array_merge($condiciones, $payload, [
                'created_at' => now(),
            ]));
        }

        return back()->with('success', 'Impuestos del mes actualizados correctamente.');
    }

    public function concentradoPdf(Request $request)
    {
        $data = $this->obtenerDatosConcentrado($request);
        $pdf  = Pdf::loadView('pdf.contabilidad-concentrado', $data)->setPaper('letter', 'landscape');
        return $pdf->stream("Concentrado-IVA-ISR-{$data['anio']}.pdf");
    }

    private function obtenerDatosIvaPagado(Request $request): array
    {
        $desde   = $request->input('desde', now()->startOfYear()->format('Y-m-d'));
        $hasta   = $request->input('hasta', now()->endOfMonth()->format('Y-m-d'));
        $estatus = $request->input('estatus', 'todos');
        $origen  = $request->input('origen', 'todos');

        $query = Compra::with(['proveedor', 'banco'])
            ->whereDate('fecha', '>=', $desde)
            ->whereDate('fecha', '<=', $hasta)
            ->orderByDesc('id');

        if ($origen !== 'todos') {
            $query->whereRaw('LOWER(tipo) = ?', [strtolower($origen)]);
        }

        $registros = collect();

        foreach ($query->get() as $c) {
            $est = strtolower($c->estatus_pago ?: 'pendiente');
            if ($estatus !== 'todos' && $est !== $estatus) {
                continue;
            }

            $tieneFactura = !empty($c->factura);
            $subtotal     = (float) ($c->importe ?: $c->subtotal_1);
            $iva          = $tieneFactura ? (float) $c->iva : 0.0;
            $importeTotal = $tieneFactura ? (float) $c->total : $subtotal;
            $saldo        = in_array($est, ['pendiente', 'vencida']) ? $importeTotal : 0.0;

            $tipoEtiqueta = match (strtolower((string) $c->tipo)) {
                'internacional', 'ci' => 'Internacional',
                default               => 'Nacional',
            };

            $registros->push([
                'uid'               => "iva-oc-{$c->id}",
                'tipo'              => $tipoEtiqueta,
                'folio'             => $c->folio ?: "OC-{$c->id}",
                'factura'           => $c->factura ?? '',
                'fecha_vencimiento' => $c->fecha_vencimiento?->format('Y-m-d') ?? '',
                'proveedor'         => $c->proveedor?->nombre ?? $c->proveedor?->razon_social ?? 'Sin proveedor',
                'fecha_pago'        => $c->fecha_pago?->format('Y-m-d') ?? '',
                'banco'             => $c->banco?->nombre ?? '',
                'subtotal'          => $subtotal,
                'iva'               => $iva,
                'importe'           => $importeTotal,
                'estatus'           => $est,
                'saldo'             => $saldo,
            ]);
        }

        $pagadas = $registros->where('estatus', 'pagada');

        return [
            'registros' => $registros->values(),
            'filtros'   => [
                'desde'   => $desde,
                'hasta'   => $hasta,
                'estatus' => $estatus,
                'origen'  => $origen,
            ],
            'totales' => [
                'subtotal_pagado' => round($pagadas->sum('subtotal'), 2),
                'iva_pagado'      => round($pagadas->sum('iva'), 2),
                'importe_pagado'  => round($pagadas->sum('importe'), 2),
                'iva_pendiente'   => round($registros->whereIn('estatus', ['pendiente', 'vencida'])->sum('iva'), 2),
                'saldo_pendiente' => round($registros->sum('saldo'), 2),
            ],
        ];
    }

    public function ivaPagado(Request $request)
    {
        return Inertia::render('Contabilidad/IvaPagado', $this->obtenerDatosIvaPagado($request));
    }

    public function ivaPagadoPdf(Request $request)
    {
        $data = $this->obtenerDatosIvaPagado($request);
        $pdf  = Pdf::loadView('pdf.contabilidad-iva-pagado', $data)->setPaper('letter', 'landscape');
        return $pdf->stream("Contabilidad-IVA-Pagado-{$data['filtros']['desde']}-a-{$data['filtros']['hasta']}.pdf");
    }
}