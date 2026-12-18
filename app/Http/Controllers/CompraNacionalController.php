<?php

namespace App\Http\Controllers;

use App\Models\Compra;
use App\Models\CompraDetalle;
use App\Models\Empleado;
use App\Models\Empresa;
use App\Models\Proveedor;
use App\Models\Sucursal;
use App\Services\CalendarioSyncService;
use App\Services\CompraInventarioService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class CompraNacionalController extends Controller
{
    public function index()
    {
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $query = Compra::with([
            'proveedor',
            'comprador',
            'detalles',
            'historiales.usuario',
        ])
            ->where('tipo', 'nacional')
            ->orderByDesc('fecha')
            ->orderByDesc('id');

        if ($sucursalActivaId && Schema::hasColumn('compras', 'sucursal_id')) {
            $query->where('sucursal_id', $sucursalActivaId);
        }

        $comprasRaw = $query->get();

        $compras = $comprasRaw->map(function ($c) {
            $primerDetalle = $c->detalles->first();
            $totalPiezas   = (float) $c->detalles->sum('cantidad');
            $resumenEquipo = $primerDetalle
                ? ($c->detalles->count() > 1
                    ? "{$primerDetalle->descripcion} (+ " . ($c->detalles->count() - 1) . " partidas)"
                    : $primerDetalle->descripcion)
                : 'Sin partidas';

            return [
                'id'                  => $c->id,
                'folio'               => $c->folio,
                'fecha'               => $c->fecha->format('Y-m-d'),
                'comprador_id'        => $c->comprador_id,
                'comprador_nombre'    => $c->comprador?->nombre ?? 'No asignado',
                'comprador_telefono'  => $c->comprador_telefono ?? '',
                'proveedor_id'        => $c->proveedor_id,
                'proveedor_nombre'    => $c->proveedor?->nombre_comercial ?? 'Sin proveedor',
                'contacto_nombre'     => $c->contacto_nombre ?? '',
                'contacto_email'      => $c->contacto_email ?? '',
                'contacto_celular'    => $c->contacto_celular ?? '',
                'origen'              => $c->origen ?? '',
                'equipo_principal'    => $resumenEquipo,
                'cantidad_total'      => $totalPiezas,
                'subtotal_1'          => (float) $c->subtotal_1,
                'descuento_general'   => (float) $c->descuento_general,
                'importe'             => (float) $c->importe,
                'iva'                 => (float) $c->iva,
                'total'               => (float) $c->total,
                'notas'               => $c->notas ?? '',
                'estatus'             => $c->estatus,
                'inventario_aplicado' => (bool) $c->inventario_aplicado,
                'detalles'            => $c->detalles->map(fn ($d) => [
                    'id'                   => $d->id,
                    'articulo_id'          => $d->articulo_id,
                    'descripcion'          => $d->descripcion,
                    'cantidad'             => (float) $d->cantidad,
                    'precio_unitario'      => (float) $d->precio_unitario,
                    'descuento_porcentaje' => (float) $d->descuento_porcentaje,
                    'total_linea'          => (float) $d->total_linea,
                ]),
                'historiales'         => $c->historiales->map(fn ($h) => [
                    'id'               => $h->id,
                    'fecha'            => $h->created_at?->format('Y-m-d H:i'),
                    'usuario'          => $h->usuario?->name ?? 'Sistema',
                    'accion'           => $h->accion,
                    'estatus_anterior' => $h->estatus_anterior,
                    'estatus_nuevo'    => $h->estatus_nuevo,
                    'detalle'          => $h->detalle,
                ]),
            ];
        });

        $resumen = [
            'total_ordenes'    => $compras->count(),
            'pendientes_count' => $compras->whereIn('estatus', ['pendiente', 'autorizada'])->count(),
            'recibidas_count'  => $compras->where('estatus', 'recibida')->count(),
            'monto_total'      => round((float) $compras->where('estatus', '!=', 'cancelada')->sum('total'), 2),
        ];

        $empleados = Empleado::orderBy('nombre', 'asc')
            ->get(['id', 'nombre', 'telefono_celular', 'telefono_casa'])
            ->map(fn ($e) => [
                'id'       => $e->id,
                'nombre'   => $e->nombre,
                'telefono' => $e->telefono_celular ?: ($e->telefono_casa ?: ''),
            ]);

        $proveedores = Proveedor::whereIn('tipo_proveedor', ['Nacional', 'Ambos'])
            ->orderBy('nombre_comercial', 'asc')
            ->get()
            ->map(function ($p) {
                $contactos = [];

                foreach ([1, 2, 3] as $idx) {
                    $nom = $p->{"contacto_{$idx}_nombre"};

                    if (!empty($nom)) {
                        $contactos[] = [
                            'nombre'  => $nom,
                            'email'   => $p->{"contacto_{$idx}_email"} ?: '',
                            'celular' => $p->{"contacto_{$idx}_celular"} ?: ($p->{"contacto_{$idx}_telefono"} ?: ''),
                        ];
                    }
                }

                return [
                    'id'        => $p->id,
                    'nombre'    => $p->nombre_comercial ?: $p->razon_social,
                    'rfc'       => $p->rfc ?: '',
                    'origen'    => $p->estado ?: ($p->pais ?: 'México'),
                    'descuento' => (float) ($p->descuento ?? 0),
                    'contactos' => $contactos,
                ];
            });

        $articulos = $this->obtenerArticulosCatalogo();

        return Inertia::render('Compras/ComprasNacionales', [
            'compras'     => $compras,
            'empleados'   => $empleados,
            'proveedores' => $proveedores,
            'articulos'   => $articulos,
            'resumen'     => $resumen,
        ]);
    }

    public function store(Request $request, CompraInventarioService $inventarioService)
    {
        $validated = $this->validarCompra($request);
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        DB::transaction(function () use ($validated, $inventarioService, $sucursalActivaId) {
            $consecutivo = Compra::where('tipo', 'nacional')->count() + 1;
            $folio = 'CN-' . str_pad((string) $consecutivo, 5, '0', STR_PAD_LEFT);

            $calculos = $this->calcularTotales($validated['partidas'], $validated['descuento_general'] ?? 0);

            $compra = Compra::create([
                'sucursal_id'        => $sucursalActivaId ?: null,
                'user_id'            => Auth::id(),
                'tipo'               => 'nacional',
                'folio'              => $folio,
                'fecha'              => $validated['fecha'],
                'comprador_id'       => $validated['comprador_id'] ?? null,
                'comprador_telefono' => $validated['comprador_telefono'] ?? null,
                'proveedor_id'       => $validated['proveedor_id'],
                'contacto_nombre'    => $validated['contacto_nombre'] ?? null,
                'contacto_email'     => $validated['contacto_email'] ?? null,
                'contacto_celular'   => $validated['contacto_celular'] ?? null,
                'origen'             => $validated['origen'] ?? null,
                'subtotal_1'         => $calculos['subtotal_1'],
                'descuento_general'  => $calculos['descuento_general'],
                'importe'            => $calculos['importe'],
                'iva'                => $calculos['iva'],
                'total'              => $calculos['total'],
                'notas'              => $validated['notas'] ?? null,
                'estatus'            => 'pendiente',
            ]);

            foreach ($calculos['lineas'] as $linea) {
                CompraDetalle::create([
                    'compra_id'            => $compra->id,
                    'articulo_id'          => $linea['articulo_id'],
                    'descripcion'          => $linea['descripcion'],
                    'cantidad'             => $linea['cantidad'],
                    'precio_unitario'      => $linea['precio_unitario'],
                    'descuento_porcentaje' => $linea['descuento_porcentaje'],
                    'total_linea'          => $linea['total_linea'],
                ]);
            }

            CalendarioSyncService::sincronizarCompra($compra->fresh(['proveedor', 'detalles']), 'nacional');

            $inventarioService->registrarEvento(
                $compra,
                'creada',
                "Orden de compra {$compra->folio} creada por un total de $" . number_format((float) $compra->total, 2) . " MXN."
            );
        });

        return back()->with('success', 'Orden de compra nacional registrada correctamente.');
    }

    public function update(Request $request, Compra $compra, CompraInventarioService $inventarioService)
    {
        $validated = $this->validarCompra($request);

        DB::transaction(function () use ($compra, $validated, $inventarioService) {
            $reaplicarInventario = ($compra->estatus === 'recibida' && $compra->inventario_aplicado);
            if ($reaplicarInventario) {
                $inventarioService->ajustarStockCompra($compra, -1);
            }

            $calculos = $this->calcularTotales($validated['partidas'], $validated['descuento_general'] ?? 0);

            $compra->update([
                'fecha'              => $validated['fecha'],
                'comprador_id'       => $validated['comprador_id'] ?? null,
                'comprador_telefono' => $validated['comprador_telefono'] ?? null,
                'proveedor_id'       => $validated['proveedor_id'],
                'contacto_nombre'    => $validated['contacto_nombre'] ?? null,
                'contacto_email'     => $validated['contacto_email'] ?? null,
                'contacto_celular'   => $validated['contacto_celular'] ?? null,
                'origen'             => $validated['origen'] ?? null,
                'subtotal_1'         => $calculos['subtotal_1'],
                'descuento_general'  => $calculos['descuento_general'],
                'importe'            => $calculos['importe'],
                'iva'                => $calculos['iva'],
                'total'              => $calculos['total'],
                'notas'              => $validated['notas'] ?? null,
            ]);

            $compra->detalles()->delete();

            foreach ($calculos['lineas'] as $linea) {
                CompraDetalle::create([
                    'compra_id'            => $compra->id,
                    'articulo_id'          => $linea['articulo_id'],
                    'descripcion'          => $linea['descripcion'],
                    'cantidad'             => $linea['cantidad'],
                    'precio_unitario'      => $linea['precio_unitario'],
                    'descuento_porcentaje' => $linea['descuento_porcentaje'],
                    'total_linea'          => $linea['total_linea'],
                ]);
            }

            if ($reaplicarInventario) {
                $compra->load('detalles');
                $inventarioService->ajustarStockCompra($compra, +1);
            }

            $inventarioService->registrarEvento(
                $compra,
                'editada',
                "Orden de compra {$compra->folio} modificada." . ($reaplicarInventario ? " Stock ajustado automáticamente." : "")
            );
        });

        return back()->with('success', 'Orden de compra actualizada correctamente.');
    }

    public function cambiarEstatus(Request $request, Compra $compra, CompraInventarioService $inventarioService)
    {
        $validated = $request->validate([
            'estatus' => 'required|in:pendiente,autorizada,recibida,cancelada',
        ]);

        $nuevoEstatus = $validated['estatus'];
        $estatusPago  = $compra->estatus_pago ?: 'pendiente';

        if ($estatusPago === 'pagada' && $nuevoEstatus !== 'recibida') {
            return back()->withErrors([
                'estatus' => 'Esta orden de compra ya está Pagada en Cuentas por Pagar; únicamente se puede cambiar su estatus a Recibida.',
            ]);
        }

        if ($nuevoEstatus === 'recibida' && $estatusPago !== 'pagada') {
            return back()->withErrors([
                'estatus' => 'La orden debe marcarse como Pagada en Administración -> Cuentas por Pagar antes de pasarla a Recibida.',
            ]);
        }

        $mensaje = $inventarioService->procesarCambioEstatus($compra, $nuevoEstatus);

        return back()->with('success', $mensaje);
    }

    public function destroy(Compra $compra, CompraInventarioService $inventarioService)
    {
        DB::transaction(function () use ($compra, $inventarioService) {
            if ($compra->estatus === 'recibida' && $compra->inventario_aplicado) {
                $inventarioService->ajustarStockCompra($compra, -1);
            }
            CalendarioSyncService::eliminarPorOrigen('compra', $compra->id, $compra->folio ?? null);
            $compra->delete();
        });

        return back()->with('success', 'Orden de compra eliminada correctamente.');
    }

    public function generarPdf(Compra $compra)
    {
        $compra->load(['proveedor', 'comprador', 'detalles']);
        $sucursal = Sucursal::find($compra->sucursal_id);
        $empresa  = Empresa::first();

        $pdf = Pdf::loadView('pdf.compra_nacional', [
            'compra'   => $compra,
            'sucursal' => $sucursal,
            'empresa'  => $empresa,
        ])->setPaper('letter', 'portrait');

        return $pdf->stream("orden-compra-{$compra->folio}.pdf");
    }

    public function enviarCorreo(Request $request, Compra $compra, CompraInventarioService $inventarioService)
    {
        $validated = $request->validate([
            'correo' => 'required|email',
        ]);

        $compra->load(['proveedor', 'comprador', 'detalles']);
        $sucursal = Sucursal::find($compra->sucursal_id);
        $empresa  = Empresa::first();

        $pdf = Pdf::loadView('pdf.compra_nacional', [
            'compra'   => $compra,
            'sucursal' => $sucursal,
            'empresa'  => $empresa,
        ])->setPaper('letter', 'portrait');

        Mail::raw(
            "Adjunto enviamos la Orden de Compra Nacional {$compra->folio} por un total de $" . number_format((float) $compra->total, 2) . " MXN.",
            function ($message) use ($validated, $compra, $pdf) {
                $message->to($validated['correo'])
                    ->subject("Orden de Compra {$compra->folio}")
                    ->attachData($pdf->output(), "orden-compra-{$compra->folio}.pdf", [
                        'mime' => 'application/pdf',
                    ]);
            }
        );

        $inventarioService->registrarEvento(
            $compra,
            'correo_enviado',
            "PDF de la orden enviado por correo a {$validated['correo']}."
        );

        return back()->with('success', "Orden de compra {$compra->folio} enviada a {$validated['correo']}.");
    }

    private function validarCompra(Request $request): array
    {
        return $request->validate([
            'fecha'                           => 'required|date',
            'comprador_id'                    => 'nullable|exists:empleados,id',
            'comprador_telefono'              => 'nullable|string|max:40',
            'proveedor_id'                    => 'required|exists:proveedores,id',
            'contacto_nombre'                 => 'nullable|string|max:150',
            'contacto_email'                  => 'nullable|string|max:150',
            'contacto_celular'                => 'nullable|string|max:40',
            'origen'                          => 'nullable|string|max:120',
            'descuento_general'               => 'nullable|numeric|min:0',
            'notas'                           => 'nullable|string|max:1000',
            'partidas'                        => 'required|array|min:1',
            'partidas.*.articulo_id'          => 'nullable|integer',
            'partidas.*.descripcion'          => 'required|string|max:500',
            'partidas.*.cantidad'             => 'required|numeric|min:0.01',
            'partidas.*.precio_unitario'      => 'required|numeric|min:0',
            'partidas.*.descuento_porcentaje' => 'nullable|numeric|min:0|max:100',
        ], [
            'partidas.required' => 'Debes agregar al menos un artículo a la orden de compra.',
            'partidas.min'      => 'Debes agregar al menos un artículo a la orden de compra.',
        ]);
    }

    private function calcularTotales(array $partidas, float $descuentoGeneral): array
    {
        $subtotal1 = 0;
        $lineas = [];

        foreach ($partidas as $item) {
            $cant = round((float) $item['cantidad'], 2);
            $pu   = round((float) $item['precio_unitario'], 2);
            $desc = round((float) ($item['descuento_porcentaje'] ?? 0), 2);

            $precioConDesc = $pu - ($pu * ($desc / 100));
            $totalLinea    = round($cant * $precioConDesc, 2);
            $subtotal1    += $totalLinea;

            $lineas[] = [
                'articulo_id'          => $item['articulo_id'] ?? null,
                'descripcion'          => $item['descripcion'],
                'cantidad'             => $cant,
                'precio_unitario'      => $pu,
                'descuento_porcentaje' => $desc,
                'total_linea'          => $totalLinea,
            ];
        }

        $subtotal1 = round($subtotal1, 2);
        $descGen   = min($subtotal1, max(0, round($descuentoGeneral, 2)));
        $importe   = round($subtotal1 - $descGen, 2);
        $iva       = round($importe * 0.16, 2);
        $total     = round($importe + $iva, 2);

        return [
            'subtotal_1'        => $subtotal1,
            'descuento_general' => $descGen,
            'importe'           => $importe,
            'iva'               => $iva,
            'total'             => $total,
            'lineas'            => $lineas,
        ];
    }

    private function obtenerArticulosCatalogo()
    {
        $clase = null;
        if (class_exists(\App\Models\Articulo::class)) {
            $clase = \App\Models\Articulo::class;
        } elseif (class_exists(\App\Models\Equipo::class)) {
            $clase = \App\Models\Equipo::class;
        }

        if (!$clase) {
            return collect();
        }

        return $clase::orderBy('nombre')
            ->get()
            ->map(fn ($a) => [
                'id'            => $a->id,
                'nombre'        => $a->nombre,
                'precio_compra' => (float) ($a->precio_compra ?? $a->costo ?? $a->precio ?? 0),
            ]);
    }
}