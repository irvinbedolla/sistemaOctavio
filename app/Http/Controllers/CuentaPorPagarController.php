<?php

namespace App\Http\Controllers;

use App\Models\Banco;
use App\Models\BancoMovimiento;
use App\Models\Compra;
use App\Services\CompraInventarioService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class CuentaPorPagarController extends Controller
{
    public function index()
    {
        $comprasRaw = Compra::with(['proveedor', 'banco'])
            ->where('estatus', '!=', 'cancelada')
            ->orderByDesc('fecha')
            ->orderByDesc('id')
            ->get();

        $cuentas = $comprasRaw->map(function ($c) {
            $estatusPago = $c->estatus_pago ?: 'pendiente';
            $total = (float) $c->total;
            $saldo = $estatusPago === 'pagada' ? 0.0 : $total;

            $fechaVenc = $c->fecha_vencimiento
                ? $c->fecha_vencimiento->format('Y-m-d')
                : ($c->fecha && $c->tiempo_entrega_dias
                    ? $c->fecha->copy()->addDays((int) $c->tiempo_entrega_dias)->format('Y-m-d')
                    : '');

            return [
                'id'                => $c->id,
                'folio'             => $c->folio,
                'tipo'              => $c->tipo,
                'moneda'            => $c->tipo === 'internacional' ? 'USD' : 'MXN',
                'factura'           => $c->factura ?? '',
                'fecha'             => $c->fecha?->format('Y-m-d') ?? '',
                'fecha_vencimiento' => $fechaVenc,
                'fecha_pago'        => $c->fecha_pago?->format('Y-m-d') ?? '',
                'proveedor_nombre'  => $c->proveedor?->nombre_comercial ?: ($c->proveedor?->razon_social ?? 'Sin proveedor'),
                'subtotal'          => (float) $c->importe,
                'iva'               => (float) $c->iva,
                'importe'           => $total,
                'saldo'             => $saldo,
                'estatus_pago'      => $estatusPago,
                'estatus_compra'    => $c->estatus,
                'banco_id'          => $c->banco_id,
                'banco_nombre'      => $c->banco ? "{$c->banco->clave} - {$c->banco->nombre}" : '',
                'pdf_url'           => $c->tipo === 'internacional'
                    ? route('compras.internacionales.pdf', $c->id)
                    : route('compras.nacionales.pdf', $c->id),
            ];
        });

        $bancos = Banco::where('activo', true)
            ->orderBy('clave')
            ->orderBy('nombre')
            ->get(['id', 'clave', 'nombre', 'cuenta', 'saldo']);

        $resumen = [
            'total_registros'     => $cuentas->count(),
            'pendientes_count'    => $cuentas->where('estatus_pago', 'pendiente')->count(),
            'vencidas_count'      => $cuentas->where('estatus_pago', 'vencida')->count(),
            'pagadas_count'       => $cuentas->where('estatus_pago', 'pagada')->count(),
            'saldo_pendiente_mxn' => round((float) $cuentas->where('moneda', 'MXN')->whereIn('estatus_pago', ['pendiente', 'vencida'])->sum('saldo'), 2),
            'saldo_pendiente_usd' => round((float) $cuentas->where('moneda', 'USD')->whereIn('estatus_pago', ['pendiente', 'vencida'])->sum('saldo'), 2),
            'pagado_mxn'          => round((float) $cuentas->where('moneda', 'MXN')->where('estatus_pago', 'pagada')->sum('importe'), 2),
            'pagado_usd'          => round((float) $cuentas->where('moneda', 'USD')->where('estatus_pago', 'pagada')->sum('importe'), 2),
        ];

        return Inertia::render('Administracion/CuentasPorPagar', [
            'cuentas' => $cuentas,
            'bancos'  => $bancos,
            'resumen' => $resumen,
        ]);
    }

    public function cambiarEstatus(Request $request, Compra $compra, CompraInventarioService $inventarioService)
    {
        $estatusActual = $compra->estatus_pago ?: 'pendiente';

        if ($estatusActual !== 'pendiente') {
            return back()->withErrors([
                'estatus_pago' => 'Solo se puede modificar el estatus de cuentas que se encuentran en estado Pendiente.',
            ]);
        }

        $validated = $request->validate([
            'estatus_pago' => 'required|in:pendiente,pagada,vencida',
            'banco_id'     => 'required_if:estatus_pago,pagada|nullable|exists:bancos,id',
            'fecha_pago'   => 'nullable|date',
            'factura'      => 'nullable|string|max:100',
        ], [
            'banco_id.required_if' => 'Debes seleccionar el banco con el cual se realizó el pago.',
        ]);

        $nuevoEstatus = $validated['estatus_pago'];

        if ($nuevoEstatus === 'pendiente') {
            return back();
        }

        DB::transaction(function () use ($compra, $validated, $nuevoEstatus, $inventarioService) {
            $datosActualizar = [
                'estatus_pago' => $nuevoEstatus,
            ];

            if (!empty($validated['factura'])) {
                $datosActualizar['factura'] = $validated['factura'];
            }

            if ($nuevoEstatus === 'pagada') {
                $banco = Banco::lockForUpdate()->findOrFail($validated['banco_id']);
                $monto = round((float) $compra->total, 2);
                $saldoAnterior = round((float) ($banco->saldo ?? 0), 2);
                $saldoNuevo = round($saldoAnterior - $monto, 2);
                $fechaPago = $validated['fecha_pago'] ?? now()->format('Y-m-d');

                $datosActualizar['banco_id'] = $banco->id;
                $datosActualizar['fecha_pago'] = $fechaPago;

                $banco->update([
                    'saldo'       => $saldoNuevo,
                    'movimientos' => "Cargo OC {$compra->folio} (-$" . number_format($monto, 2) . ")",
                ]);

                BancoMovimiento::create([
                    'sucursal_id'    => $compra->sucursal_id,
                    'banco_id'       => $banco->id,
                    'compra_id'      => $compra->id,
                    'user_id'        => Auth::id(),
                    'fecha'          => $fechaPago,
                    'tipo'           => 'cargo',
                    'concepto'       => "Pago Orden de Compra {$compra->folio} - " . ($compra->proveedor?->nombre_comercial ?: ($compra->proveedor?->razon_social ?? 'Proveedor')),
                    'referencia'     => $validated['factura'] ?? $compra->folio,
                    'monto'          => $monto,
                    'saldo_anterior' => $saldoAnterior,
                    'saldo_nuevo'    => $saldoNuevo,
                ]);

                $moneda = $compra->tipo === 'internacional' ? 'USD' : 'MXN';
                $inventarioService->registrarEvento(
                    $compra,
                    'pago_registrado',
                    "Cuenta por pagar liquidada por $" . number_format($monto, 2) . " {$moneda} con cargo a banco {$banco->clave} - {$banco->nombre}."
                );
            } else {
                $inventarioService->registrarEvento(
                    $compra,
                    'cuenta_vencida',
                    "Cuenta por pagar marcada como Vencida en Administración."
                );
            }

            $compra->update($datosActualizar);
        });

        $msg = $nuevoEstatus === 'pagada'
            ? "Compra {$compra->folio} marcada como Pagada y cargo registrado en banco."
            : "Compra {$compra->folio} marcada como Vencida.";

        return back()->with('success', $msg);
    }

    public function actualizarDatos(Request $request, Compra $compra)
    {
        $validated = $request->validate([
            'factura'           => 'nullable|string|max:100',
            'fecha_vencimiento' => 'nullable|date',
        ]);

        $compra->update([
            'factura'           => $validated['factura'] ?: null,
            'fecha_vencimiento' => $validated['fecha_vencimiento'] ?: null,
        ]);

        return back()->with('success', "Datos de factura/vencimiento actualizados para {$compra->folio}.");
    }
}