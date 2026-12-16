<?php

namespace App\Http\Controllers;

use App\Models\Banco;
use App\Models\Venta;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class AdministracionFinanzasController extends Controller
{
    public function porCobrar()
    {
        $cuentas = collect();

        // 1. Contratos de Ventas
        if (Schema::hasTable('ventas')) {
            $ventas = Venta::with(['cliente', 'bancoCobro'])
                ->whereNotNull('contrato_folio')
                ->orderByDesc('id')
                ->get();

            foreach ($ventas as $v) {
                $tieneFactura = !empty($v->factura_folio);
                $subtotal     = (float) ($v->importe ?: $v->subtotal);
                $iva          = $tieneFactura ? (float) $v->iva : 0.0;
                $totalCobrar  = $tieneFactura ? (float) $v->total : $subtotal;
                $estatus      = $v->estatus_cobro ?: 'pendiente';
                $saldo        = in_array($estatus, ['pendiente', 'vencida']) ? $totalCobrar : 0.0;

                $cuentas->push([
                    'uid'            => "venta-{$v->id}",
                    'id'             => $v->id,
                    'tipo'           => 'Venta',
                    'contrato'       => $v->contrato_folio ?: $v->folio,
                    'fecha_contrato' => $v->contrato_generado_at?->format('Y-m-d H:i')
                        ?? ($v->fecha?->format('Y-m-d') ?? ''),
                    'factura'        => $v->factura_folio ?? '',
                    'fecha_factura'  => $v->fecha_factura ?? '',
                    'cliente'        => $v->cliente?->nombre ?? 'Sin cliente',
                    'evento'         => $v->notas ?: 'Venta de Equipo',
                    'moneda'         => $v->moneda ?: 'MXN',
                    'subtotal'       => $subtotal,
                    'iva'            => $iva,
                    'total'          => $totalCobrar,
                    'fecha_pago'     => $v->fecha_pago ?? '',
                    'estatus'        => $estatus,
                    'banco_id'       => $v->banco_cobro_id,
                    'banco_nombre'   => $v->bancoCobro?->nombre ?? '',
                    'saldo'          => $saldo,
                ]);
            }
        }

        // 2. Contratos de Rentas
        $modeloRenta = class_exists(\App\Models\Renta::class) ? \App\Models\Renta::class : null;
        if ($modeloRenta && Schema::hasTable((new $modeloRenta)->getTable())) {
            $tablaRenta = (new $modeloRenta)->getTable();
            $queryRentas = $modeloRenta::with('cliente');

            if (Schema::hasColumn($tablaRenta, 'contrato_folio')) {
                $queryRentas->whereNotNull('contrato_folio');
            } else {
                $colEst = Schema::hasColumn($tablaRenta, 'estatus') ? 'estatus' : 'status';
                if (Schema::hasColumn($tablaRenta, $colEst)) {
                    $queryRentas->where($colEst, '!=', 'cotizacion');
                }
            }

            foreach ($queryRentas->orderByDesc('id')->get() as $r) {
                $tieneFactura = !empty($r->factura_folio);
                $subtotal     = (float) ($r->importe ?? $r->subtotal ?? 0);
                $iva          = $tieneFactura ? (float) ($r->iva ?? 0) : 0.0;
                $totalCobrar  = $tieneFactura ? (float) ($r->total ?? 0) : $subtotal;
                $estatus      = $r->estatus_cobro ?: 'pendiente';
                $saldo        = in_array($estatus, ['pendiente', 'vencida']) ? $totalCobrar : 0.0;
                $banco        = $r->banco_cobro_id ? Banco::find($r->banco_cobro_id) : null;

                $cuentas->push([
                    'uid'            => "renta-{$r->id}",
                    'id'             => $r->id,
                    'tipo'           => 'Renta',
                    'contrato'       => $r->contrato_folio ?? $r->folio ?? "RTA-{$r->id}",
                    'fecha_contrato' => $r->contrato_generado_at?->format('Y-m-d H:i')
                        ?? ($r->fecha_inicio ?? $r->created_at?->format('Y-m-d') ?? ''),
                    'factura'        => $r->factura_folio ?? '',
                    'fecha_factura'  => $r->fecha_factura ?? '',
                    'cliente'        => $r->cliente?->nombre ?? 'Sin cliente',
                    'evento'         => $r->evento ?? $r->nombre_evento ?? '',
                    'moneda'         => $r->moneda ?? 'MXN',
                    'subtotal'       => $subtotal,
                    'iva'            => $iva,
                    'total'          => $totalCobrar,
                    'fecha_pago'     => $r->fecha_pago ?? '',
                    'estatus'        => $estatus,
                    'banco_id'       => $r->banco_cobro_id,
                    'banco_nombre'   => $banco?->nombre ?? '',
                    'saldo'          => $saldo,
                ]);
            }
        }

        // Consultar bancos sin exigir columnas inexistentes
        $bancos = Banco::orderBy('nombre')->get()->map(function ($b) {
            return [
                'id'            => $b->id,
                'nombre'        => $b->nombre,
                'numero_cuenta' => $b->numero_cuenta ?? $b->cuenta ?? $b->clabe ?? '',
                'saldo'         => (float) ($b->saldo ?? 0),
            ];
        });

        $resumen = [
            'total_por_cobrar' => round($cuentas->sum('saldo'), 2),
            'total_vencido'    => round($cuentas->where('estatus', 'vencida')->sum('saldo'), 2),
            'total_pendiente'  => round($cuentas->where('estatus', 'pendiente')->sum('saldo'), 2),
            'total_cobrado'    => round($cuentas->where('estatus', 'pagada')->sum('total'), 2),
        ];

        return Inertia::render('Administracion/CuentasPorCobrar', [
            'cuentas' => $cuentas->values(),
            'bancos'  => $bancos,
            'resumen' => $resumen,
        ]);
    }

    public function actualizarEstatusCobro(Request $request)
    {
        $validated = $request->validate([
            'tipo'          => 'required|in:Venta,Renta',
            'id'            => 'required|integer',
            'estatus'       => 'required|in:pendiente,vencida,pagada',
            'banco_id'      => 'nullable|exists:bancos,id',
            'fecha_pago'    => 'nullable|date',
            'factura_folio' => 'nullable|string|max:50',
            'fecha_factura' => 'nullable|date',
        ]);

        if ($validated['estatus'] === 'pagada' && empty($validated['banco_id'])) {
            return back()->withErrors([
                'banco_id' => 'Selecciona la cuenta bancaria donde ingresó el pago.',
            ]);
        }

        DB::transaction(function () use ($validated) {
            $registro = $validated['tipo'] === 'Venta'
                ? Venta::lockForUpdate()->findOrFail($validated['id'])
                : \App\Models\Renta::lockForUpdate()->findOrFail($validated['id']);

            $facturaFolio   = $validated['factura_folio'] ?? $registro->factura_folio;
            $tieneFactura   = !empty($facturaFolio);
            $subtotal       = (float) ($registro->importe ?? $registro->subtotal ?? 0);
            $montoOperacion = $tieneFactura ? (float) ($registro->total ?? 0) : $subtotal;

            $estatusAnterior = $registro->estatus_cobro ?: 'pendiente';
            $bancoAnteriorId = $registro->banco_cobro_id;

            if ($estatusAnterior === 'pagada' && $bancoAnteriorId) {
                $bancoPrev = Banco::lockForUpdate()->find($bancoAnteriorId);
                if ($bancoPrev && Schema::hasColumn('bancos', 'saldo')) {
                    $bancoPrev->update([
                        'saldo' => (float) $bancoPrev->saldo - $montoOperacion,
                    ]);
                }
            }

            $nuevoBancoId   = null;
            $nuevaFechaPago = null;

            if ($validated['estatus'] === 'pagada') {
                $nuevoBancoId   = $validated['banco_id'];
                $nuevaFechaPago = $validated['fecha_pago'] ?: now()->format('Y-m-d');

                $bancoNuevo = Banco::lockForUpdate()->find($nuevoBancoId);
                if ($bancoNuevo && Schema::hasColumn('bancos', 'saldo')) {
                    $bancoNuevo->update([
                        'saldo' => (float) $bancoNuevo->saldo + $montoOperacion,
                    ]);
                }
            }

            $registro->update([
                'factura_folio'  => $facturaFolio,
                'fecha_factura'  => $validated['fecha_factura'] ?? $registro->fecha_factura,
                'fecha_pago'     => $nuevaFechaPago,
                'estatus_cobro'  => $validated['estatus'],
                'banco_cobro_id' => $nuevoBancoId,
            ]);
        });

        return back()->with('success', 'Estatus de cobranza y saldo bancario actualizados correctamente.');
    }

    public function ingresosEgresos(Request $request)
    {
        $desde = $request->input('desde', now()->startOfYear()->format('Y-m-d'));
        $hasta = $request->input('hasta', now()->endOfMonth()->format('Y-m-d'));

        $movimientos = collect();

        // 1. INGRESOS: Ventas pagadas
        if (Schema::hasTable('ventas') && Schema::hasColumn('ventas', 'estatus_cobro')) {
            $ventasPagadas = Venta::with(['cliente', 'bancoCobro'])
                ->where('estatus_cobro', 'pagada')
                ->whereDate('fecha_pago', '>=', $desde)
                ->whereDate('fecha_pago', '<=', $hasta)
                ->get();

            foreach ($ventasPagadas as $v) {
                $monto = !empty($v->factura_folio)
                    ? (float) $v->total
                    : (float) ($v->importe ?: $v->subtotal);

                $movimientos->push([
                    'uid'        => "ing-v-{$v->id}",
                    'fecha'      => $v->fecha_pago,
                    'tipo'       => 'Ingreso',
                    'origen'     => 'Venta',
                    'referencia' => $v->contrato_folio ?: $v->folio,
                    'tercero'    => $v->cliente?->nombre ?? 'Cliente',
                    'concepto'   => $v->factura_folio ? "Factura {$v->factura_folio}" : 'Cobro de Venta',
                    'banco'      => $v->bancoCobro?->nombre ?? '-',
                    'monto'      => $monto,
                ]);
            }
        }

        // 2. INGRESOS: Rentas pagadas
        if (class_exists(\App\Models\Renta::class)) {
            $tablaRenta = (new \App\Models\Renta)->getTable();
            if (Schema::hasColumn($tablaRenta, 'estatus_cobro')) {
                $rentasPagadas = \App\Models\Renta::with('cliente')
                    ->where('estatus_cobro', 'pagada')
                    ->whereDate('fecha_pago', '>=', $desde)
                    ->whereDate('fecha_pago', '<=', $hasta)
                    ->get();

                foreach ($rentasPagadas as $r) {
                    $monto = !empty($r->factura_folio)
                        ? (float) ($r->total ?? 0)
                        : (float) ($r->importe ?? $r->subtotal ?? 0);
                    $banco = $r->banco_cobro_id ? Banco::find($r->banco_cobro_id) : null;

                    $movimientos->push([
                        'uid'        => "ing-r-{$r->id}",
                        'fecha'      => $r->fecha_pago,
                        'tipo'       => 'Ingreso',
                        'origen'     => 'Renta',
                        'referencia' => $r->contrato_folio ?? $r->folio ?? "RTA-{$r->id}",
                        'tercero'    => $r->cliente?->nombre ?? 'Cliente',
                        'concepto'   => $r->evento ?? 'Cobro de Renta',
                        'banco'      => $banco?->nombre ?? '-',
                        'monto'      => $monto,
                    ]);
                }
            }
        }

        // 3. EGRESOS: Compras pagadas (Cuentas por Pagar)
        if (class_exists(\App\Models\Compra::class)) {
            $comprasPagadas = \App\Models\Compra::with(['proveedor', 'banco'])
                ->whereRaw("LOWER(TRIM(estatus_pago)) IN ('pagada', 'pagado')")
                ->where(function ($q) use ($desde, $hasta) {
                    $q->whereDate('fecha_pago', '>=', $desde)
                      ->whereDate('fecha_pago', '<=', $hasta);
                })
                ->get();

            foreach ($comprasPagadas as $c) {
                $fechaMov = $c->fecha_pago
                    ? $c->fecha_pago->format('Y-m-d')
                    : ($c->fecha ? $c->fecha->format('Y-m-d') : '');

                // Si tiene factura se cobra total (con IVA); si no tiene factura, importe
                $monto = !empty($c->factura)
                    ? (float) $c->total
                    : (float) ($c->importe ?: $c->total);

                $origenEtiqueta = match (strtolower((string) $c->tipo)) {
                    'internacional', 'ci' => 'Compra Internacional',
                    'nacional', 'cn'      => 'Compra Nacional',
                    default               => 'Orden de Compra',
                };

                $movimientos->push([
                    'uid'        => "egr-compra-{$c->id}",
                    'fecha'      => $fechaMov,
                    'tipo'       => 'Egreso',
                    'origen'     => $origenEtiqueta,
                    'referencia' => $c->folio ?: "OC-{$c->id}",
                    'tercero'    => $c->proveedor?->nombre ?? $c->proveedor?->razon_social ?? 'Proveedor',
                    'concepto'   => !empty($c->factura)
                        ? "Factura {$c->factura}"
                        : ($c->notas ?: 'Pago a proveedor'),
                    'banco'      => $c->banco?->nombre ?? '-',
                    'monto'      => $monto,
                ]);
            }
        }

        // 4. EGRESOS / INGRESOS: Caja Chica (detecta columnas reales de la tabla)
        $tablaCaja = Schema::hasTable('caja_chica')
            ? 'caja_chica'
            : (Schema::hasTable('caja_chicas') ? 'caja_chicas' : null);

        if ($tablaCaja) {
            $colFechaCaja = Schema::hasColumn($tablaCaja, 'fecha') ? 'fecha' : 'created_at';
            $registrosCaja = DB::table($tablaCaja)
                ->whereDate($colFechaCaja, '>=', $desde)
                ->whereDate($colFechaCaja, '<=', $hasta)
                ->get();

            foreach ($registrosCaja as $g) {
                $tipoRaw = strtolower($g->tipo ?? $g->tipo_movimiento ?? 'egreso');
                $esIngreso = in_array($tipoRaw, ['ingreso', 'abono', 'deposito', 'entrada']);
                $monto = (float) ($g->egreso ?? $g->monto ?? $g->importe ?? $g->cantidad ?? 0);
                if ($esIngreso && isset($g->ingreso) && (float) $g->ingreso > 0) {
                    $monto = (float) $g->ingreso;
                }

                $fechaCaja = $g->{$colFechaCaja} ?? '';
                if (strlen($fechaCaja) > 10) {
                    $fechaCaja = substr($fechaCaja, 0, 10);
                }

                $movimientos->push([
                    'uid'        => "cc-{$g->id}",
                    'fecha'      => $fechaCaja,
                    'tipo'       => $esIngreso ? 'Ingreso' : 'Egreso',
                    'origen'     => 'Caja Chica',
                    'referencia' => $g->folio ?? $g->comprobante ?? "CC-{$g->id}",
                    'tercero'    => $g->beneficiario ?? $g->responsable ?? 'Caja Chica',
                    'concepto'   => $g->concepto ?? $g->descripcion ?? 'Movimiento de caja chica',
                    'banco'      => 'Caja Chica',
                    'monto'      => $monto,
                ]);
            }
        }

        $ordenados = $movimientos->sortByDesc('fecha')->values();

        $totalIngresos = round($ordenados->where('tipo', 'Ingreso')->sum('monto'), 2);
        $totalEgresos  = round($ordenados->where('tipo', 'Egreso')->sum('monto'), 2);

        return Inertia::render('Administracion/IngresosEgresos', [
            'movimientos' => $ordenados,
            'filtros'     => ['desde' => $desde, 'hasta' => $hasta],
            'totales'     => [
                'ingresos' => $totalIngresos,
                'egresos'  => $totalEgresos,
                'utilidad' => round($totalIngresos - $totalEgresos, 2),
            ],
        ]);
    }
}