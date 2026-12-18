<?php

namespace App\Http\Controllers;

use App\Models\Articulo;
use App\Models\Cliente;
use App\Models\Empleado;
use App\Models\Venta;
use App\Services\CalendarioSyncService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class VentaController extends Controller
{
    public function index()
    {
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $query = Venta::with(['cliente', 'vendedor', 'detalles'])
            ->orderByDesc('id');

        if ($sucursalActivaId && Schema::hasColumn('ventas', 'sucursal_id')) {
            $query->where('sucursal_id', $sucursalActivaId);
        }

        $ventasRaw = $query->get();

        $ventas = $ventasRaw->map(function ($v) {
            return [
                'id'                    => $v->id,
                'folio'                 => $v->folio,
                'contrato_folio'        => $v->contrato_folio,
                'fecha'                 => $v->fecha?->format('Y-m-d') ?? '',
                'cliente_id'            => $v->cliente_id,
                'cliente_nombre'        => $v->cliente?->nombre ?? 'Sin cliente',
                'cliente_rfc'           => $v->cliente?->rfc ?? '',
                'cliente_direccion'     => $this->formatearDireccionCliente($v->cliente),
                'contacto_nombre'       => $v->contacto_nombre ?? '',
                'contacto_email'        => $v->contacto_email ?? '',
                'contacto_celular'      => $v->contacto_celular ?? '',
                'vendedor_id'           => $v->vendedor_id,
                'vendedor_nombre'       => $v->vendedor?->nombre ?? 'Sin vendedor',
                'vendedor_email'        => $v->vendedor_email ?? '',
                'vendedor_celular'      => $v->vendedor_celular ?? '',
                'moneda'                => $v->moneda ?: 'MXN',
                'vigencia'              => $v->vigencia ?? '',
                'forma_pago'            => $v->forma_pago ?? '',
                'tiempo_entrega'        => $v->tiempo_entrega ?? '',
                'tiempo_garantia'       => $v->tiempo_garantia ?? '',
                'fob'                   => $v->fob ?? '',
                'notas'                 => $v->notas ?? '',
                'subtotal'              => (float) $v->subtotal,
                'descuento'             => (float) $v->descuento,
                'importe'               => (float) $v->importe,
                'iva'                   => (float) $v->iva,
                'total'                 => (float) $v->total,
                'estatus'               => $v->estatus,
                'inventario_descontado' => (bool) $v->inventario_descontado,
                'detalles'              => $v->detalles->map(fn ($d) => [
                    'id'              => $d->id,
                    'articulo_id'     => $d->articulo_id,
                    'area_id'         => $d->area_id,
                    'area_nombre'     => $d->area_nombre ?: 'GENERAL',
                    'descripcion'     => $d->descripcion,
                    'cantidad'        => (float) $d->cantidad,
                    'precio_unitario' => (float) $d->precio_unitario,
                    'subtotal'        => (float) $d->subtotal,
                ]),
            ];
        });

        $clientes = Cliente::orderBy('nombre')->get()->map(function ($c) {
            $contactos = [];
            foreach ([1, 2, 3] as $n) {
                $nombre = $c->{"contacto_{$n}_nombre"};
                if (!empty($nombre)) {
                    $contactos[] = [
                        'indice'  => $n,
                        'nombre'  => $nombre,
                        'email'   => $c->{"contacto_{$n}_email"} ?? '',
                        'celular' => $c->{"contacto_{$n}_celular"} ?: ($c->{"contacto_{$n}_telefono"} ?? ''),
                    ];
                }
            }

            return [
                'id'        => $c->id,
                'nombre'    => $c->nombre,
                'rfc'       => $c->rfc ?? '',
                'direccion' => $this->formatearDireccionCliente($c),
                'contactos' => $contactos,
            ];
        });

        $empleados = Empleado::orderBy('nombre')->get()->map(function ($e) {
            return [
                'id'      => $e->id,
                'nombre'  => $e->nombre,
                'email'   => $e->email ?? $e->correo ?? '',
                'celular' => $e->celular ?? $e->telefono ?? '',
            ];
        });

        $columnaStock = $this->detectarColumnaStock();

        $articulos = Articulo::with('area:id,nombre')
            ->orderBy('nombre')
            ->get()
            ->map(function ($a) use ($columnaStock) {
                $precio = $a->precio_venta ?? $a->precio ?? $a->costo ?? 0;
                $stock  = $columnaStock ? (float) ($a->{$columnaStock} ?? 0) : 0;

                return [
                    'id'          => $a->id,
                    'clave'       => $a->clave ?? $a->codigo ?? '',
                    'nombre'      => $a->nombre,
                    'area_id'     => $a->area_id,
                    'area_nombre' => $a->area?->nombre ?? 'SIN ÁREA',
                    'precio'      => (float) $precio,
                    'stock'       => $stock,
                ];
            });

        return Inertia::render('Ventas/Index', [
            'ventas'    => $ventas,
            'clientes'  => $clientes,
            'empleados' => $empleados,
            'articulos' => $articulos,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validarVenta($request);
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $venta = DB::transaction(function () use ($validated, $sucursalActivaId) {
            $ultimoId = (Venta::withoutGlobalScopes()->max('id') ?? 0) + 1;
            $folio    = 'CVT-' . str_pad((string) $ultimoId, 5, '0', STR_PAD_LEFT);

            $totales = $this->calcularTotales($validated['detalles'], (float) ($validated['descuento'] ?? 0));

            $venta = Venta::create([
                'sucursal_id'      => $sucursalActivaId ?: null,
                'user_id'          => Auth::id(),
                'folio'            => $folio,
                'fecha'            => $validated['fecha'] ?? now()->format('Y-m-d'),
                'cliente_id'       => $validated['cliente_id'],
                'contacto_nombre'  => $validated['contacto_nombre'] ?? null,
                'contacto_email'   => $validated['contacto_email'] ?? null,
                'contacto_celular' => $validated['contacto_celular'] ?? null,
                'vendedor_id'      => $validated['vendedor_id'] ?? null,
                'vendedor_email'   => $validated['vendedor_email'] ?? null,
                'vendedor_celular' => $validated['vendedor_celular'] ?? null,
                'moneda'           => $validated['moneda'],
                'vigencia'         => $validated['vigencia'] ?? null,
                'forma_pago'       => $validated['forma_pago'] ?? null,
                'tiempo_entrega'   => $validated['tiempo_entrega'] ?? null,
                'tiempo_garantia'  => $validated['tiempo_garantia'] ?? null,
                'fob'              => $validated['fob'] ?? null,
                'notas'            => $validated['notas'] ?? null,
                'subtotal'         => $totales['subtotal'],
                'descuento'        => $totales['descuento'],
                'importe'          => $totales['importe'],
                'iva'              => $totales['iva'],
                'total'            => $totales['total'],
                'estatus'          => 'cotizacion',
            ]);

            foreach ($validated['detalles'] as $item) {
                $sub = round((float) $item['cantidad'] * (float) $item['precio_unitario'], 2);
                $venta->detalles()->create([
                    'articulo_id'     => $item['articulo_id'],
                    'area_id'         => $item['area_id'] ?? null,
                    'area_nombre'     => $item['area_nombre'] ?? 'GENERAL',
                    'descripcion'     => $item['descripcion'],
                    'cantidad'        => $item['cantidad'],
                    'precio_unitario' => $item['precio_unitario'],
                    'subtotal'        => $sub,
                ]);
            }

            if (method_exists(CalendarioSyncService::class, 'sincronizarVenta')) {
                CalendarioSyncService::sincronizarVenta($venta->fresh(['cliente']));
            }

            return $venta;
        });

        return back()->with('success', "Cotización de venta {$venta->folio} guardada correctamente (aún sin descontar inventario).");
    }

    public function update(Request $request, Venta $venta)
    {
        if ($venta->estatus !== 'cotizacion') {
            return back()->withErrors([
                'estatus' => 'Solo se pueden editar cotizaciones que aún no se han cerrado como Venta / Contrato.',
            ]);
        }

        $validated = $this->validarVenta($request);

        DB::transaction(function () use ($venta, $validated) {
            $totales = $this->calcularTotales($validated['detalles'], (float) ($validated['descuento'] ?? 0));

            $venta->update([
                'fecha'            => $validated['fecha'] ?? $venta->fecha,
                'cliente_id'       => $validated['cliente_id'],
                'contacto_nombre'  => $validated['contacto_nombre'] ?? null,
                'contacto_email'   => $validated['contacto_email'] ?? null,
                'contacto_celular' => $validated['contacto_celular'] ?? null,
                'vendedor_id'      => $validated['vendedor_id'] ?? null,
                'vendedor_email'   => $validated['vendedor_email'] ?? null,
                'vendedor_celular' => $validated['vendedor_celular'] ?? null,
                'moneda'           => $validated['moneda'],
                'vigencia'         => $validated['vigencia'] ?? null,
                'forma_pago'       => $validated['forma_pago'] ?? null,
                'tiempo_entrega'   => $validated['tiempo_entrega'] ?? null,
                'tiempo_garantia'  => $validated['tiempo_garantia'] ?? null,
                'fob'              => $validated['fob'] ?? null,
                'notas'            => $validated['notas'] ?? null,
                'subtotal'         => $totales['subtotal'],
                'descuento'        => $totales['descuento'],
                'importe'          => $totales['importe'],
                'iva'              => $totales['iva'],
                'total'            => $totales['total'],
            ]);

            $venta->detalles()->delete();
            foreach ($validated['detalles'] as $item) {
                $sub = round((float) $item['cantidad'] * (float) $item['precio_unitario'], 2);
                $venta->detalles()->create([
                    'articulo_id'     => $item['articulo_id'],
                    'area_id'         => $item['area_id'] ?? null,
                    'area_nombre'     => $item['area_nombre'] ?? 'GENERAL',
                    'descripcion'     => $item['descripcion'],
                    'cantidad'        => $item['cantidad'],
                    'precio_unitario' => $item['precio_unitario'],
                    'subtotal'        => $sub,
                ]);
            }
        });

        return back()->with('success', "Cotización de venta {$venta->folio} actualizada correctamente.");
    }

    public function generarContrato(Venta $venta)
    {
        if ($venta->estatus !== 'cotizacion') {
            return back()->withErrors([
                'contrato' => 'Esta venta ya fue confirmada o cerrada anteriormente.',
            ]);
        }

        $venta->load('detalles');
        if ($venta->detalles->isEmpty()) {
            return back()->withErrors([
                'contrato' => 'La cotización no tiene artículos agregados.',
            ]);
        }

        $columnaStock = $this->detectarColumnaStock();

        DB::transaction(function () use ($venta, $columnaStock) {
            $requeridosPorArticulo = [];
            foreach ($venta->detalles as $det) {
                $requeridosPorArticulo[$det->articulo_id] = ($requeridosPorArticulo[$det->articulo_id] ?? 0) + (float) $det->cantidad;
            }

            $erroresStock = [];

            foreach ($requeridosPorArticulo as $articuloId => $cantRequerida) {
                $articulo    = Articulo::lockForUpdate()->findOrFail($articuloId);
                $stockActual = $columnaStock ? (float) ($articulo->{$columnaStock} ?? 0) : 0;

                if ($stockActual < $cantRequerida) {
                    $erroresStock[] = "• {$articulo->nombre}: se requieren {$cantRequerida}, disponibles en almacén: {$stockActual}.";
                }
            }

            if (!empty($erroresStock)) {
                throw ValidationException::withMessages([
                    'contrato' => "No se puede realizar la venta porque no hay suficientes productos en existencia:\n" . implode("\n", $erroresStock),
                ]);
            }

            foreach ($requeridosPorArticulo as $articuloId => $cantRequerida) {
                $articulo = Articulo::lockForUpdate()->findOrFail($articuloId);

                if ($columnaStock) {
                    $nuevoStock = max(0, (float) ($articulo->{$columnaStock} ?? 0) - $cantRequerida);
                    $articulo->update([$columnaStock => $nuevoStock]);
                }
            }

            $contratoFolio = 'VTA-' . str_pad((string) $venta->id, 5, '0', STR_PAD_LEFT);

            $venta->update([
                'estatus'               => 'contrato',
                'contrato_folio'        => $contratoFolio,
                'contrato_generado_at'  => now(),
                'inventario_descontado' => true,
            ]);
        });

        $venta->refresh();

        return back()->with(
            'success',
            "Venta / Contrato {$venta->contrato_folio} generado correctamente. Se descontaron las cantidades vendidas del inventario."
        );
    }

    public function copiar(Venta $venta)
    {
        $venta->load('detalles');
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $nuevaVenta = DB::transaction(function () use ($venta, $sucursalActivaId) {
            $ultimoId = (Venta::withoutGlobalScopes()->max('id') ?? 0) + 1;
            $folio    = 'CVT-' . str_pad((string) $ultimoId, 5, '0', STR_PAD_LEFT);

            $copia = $venta->replicate([
                'folio',
                'fecha',
                'estatus',
                'contrato_folio',
                'contrato_generado_at',
                'inventario_descontado',
                'facturada',
            ]);

            $copia->sucursal_id           = $sucursalActivaId ?: $venta->sucursal_id;
            $copia->folio                 = $folio;
            $copia->fecha                 = now()->format('Y-m-d');
            $copia->user_id               = Auth::id();
            $copia->estatus               = 'cotizacion';
            $copia->contrato_folio        = null;
            $copia->contrato_generado_at  = null;
            $copia->inventario_descontado = false;
            $copia->facturada             = false;
            $copia->save();

            foreach ($venta->detalles as $det) {
                $copia->detalles()->create([
                    'articulo_id'     => $det->articulo_id,
                    'area_id'         => $det->area_id,
                    'area_nombre'     => $det->area_nombre,
                    'descripcion'     => $det->descripcion,
                    'cantidad'        => $det->cantidad,
                    'precio_unitario' => $det->precio_unitario,
                    'subtotal'        => $det->subtotal,
                ]);
            }

            return $copia;
        });

        return back()->with('success', "Cotización de venta copiada con el folio {$nuevaVenta->folio}.");
    }

    public function destroy(Venta $venta)
    {
        $columnaStock = $this->detectarColumnaStock();

        DB::transaction(function () use ($venta, $columnaStock) {
            if ($venta->inventario_descontado && $columnaStock) {
                $venta->load('detalles');
                foreach ($venta->detalles as $det) {
                    $articulo = Articulo::lockForUpdate()->find($det->articulo_id);
                    if ($articulo) {
                        $articulo->update([
                            $columnaStock => (float) ($articulo->{$columnaStock} ?? 0) + (float) $det->cantidad,
                        ]);
                    }
                }
            }

            CalendarioSyncService::eliminarPorOrigen('venta', $venta->id, $venta->folio ?? null);
            $venta->delete();
        });

        return back()->with('success', 'Registro de venta eliminado correctamente.');
    }

    public function generarPdf(Venta $venta)
    {
        $venta->load(['cliente', 'vendedor', 'detalles']);

        $grupos = $venta->detalles->groupBy(fn ($d) => $d->area_nombre ?: 'GENERAL');

        $pdf = Pdf::loadView('pdf.venta', [
            'venta'     => $venta,
            'grupos'    => $grupos,
            'direccion' => $this->formatearDireccionCliente($venta->cliente),
        ])->setPaper('letter', 'portrait');

        $nombreArchivo = ($venta->contrato_folio ?: $venta->folio) . '.pdf';

        return $pdf->stream($nombreArchivo);
    }

    private function validarVenta(Request $request): array
    {
        return $request->validate([
            'fecha'                      => 'nullable|date',
            'cliente_id'                 => 'required|exists:clientes,id',
            'contacto_nombre'            => 'nullable|string|max:150',
            'contacto_email'             => 'nullable|string|max:150',
            'contacto_celular'           => 'nullable|string|max:50',
            'vendedor_id'                => 'nullable|exists:empleados,id',
            'vendedor_email'             => 'nullable|string|max:150',
            'vendedor_celular'           => 'nullable|string|max:50',
            'moneda'                     => 'required|in:MXN,USD',
            'vigencia'                   => 'nullable|string|max:150',
            'forma_pago'                 => 'nullable|string|max:150',
            'tiempo_entrega'             => 'nullable|string|max:150',
            'tiempo_garantia'            => 'nullable|string|max:150',
            'fob'                        => 'nullable|string|max:150',
            'notas'                      => 'nullable|string',
            'descuento'                  => 'nullable|numeric|min:0',
            'detalles'                   => 'required|array|min:1',
            'detalles.*.articulo_id'     => 'required|exists:articulos,id',
            'detalles.*.area_id'         => 'nullable|integer',
            'detalles.*.area_nombre'     => 'nullable|string|max:150',
            'detalles.*.descripcion'     => 'required|string|max:255',
            'detalles.*.cantidad'        => 'required|numeric|min:0.01',
            'detalles.*.precio_unitario' => 'required|numeric|min:0',
        ], [
            'cliente_id.required' => 'Debes seleccionar un cliente.',
            'detalles.required'   => 'Debes agregar al menos un artículo a la venta.',
            'detalles.min'        => 'Debes agregar al menos un artículo a la venta.',
        ]);
    }

    private function calcularTotales(array $detalles, float $descuento): array
    {
        $subtotal = 0;
        foreach ($detalles as $item) {
            $subtotal += round((float) $item['cantidad'] * (float) $item['precio_unitario'], 2);
        }

        $subtotal  = round($subtotal, 2);
        $descuento = min($subtotal, round($descuento, 2));
        $importe   = round($subtotal - $descuento, 2);
        $iva       = round($importe * 0.16, 2);
        $total     = round($importe + $iva, 2);

        return compact('subtotal', 'descuento', 'importe', 'iva', 'total');
    }

    private function formatearDireccionCliente(?Cliente $cliente): string
    {
        if (!$cliente) {
            return '';
        }

        $calleNum = trim(implode(' ', array_filter([
            $cliente->calle,
            $cliente->no_exterior ? "#{$cliente->no_exterior}" : null,
            $cliente->no_interior ? "Int. {$cliente->no_interior}" : null,
        ])));

        return implode(', ', array_filter([
            $calleNum,
            $cliente->colonia,
            $cliente->cp ? "C.P. {$cliente->cp}" : null,
            $cliente->municipio,
            $cliente->estado,
        ]));
    }

    private function detectarColumnaStock(): ?string
    {
        foreach (['existencia', 'stock', 'cantidad', 'existencias'] as $col) {
            if (Schema::hasColumn('articulos', $col)) {
                return $col;
            }
        }
        return null;
    }
}