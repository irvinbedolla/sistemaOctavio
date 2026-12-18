<?php

namespace App\Http\Controllers;

use App\Models\Articulo;
use App\Models\Cliente;
use App\Models\Empleado;
use App\Models\Renta;
use App\Models\RentaApartado;
use App\Models\Venue;
use App\Services\CalendarioSyncService;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class RentaController extends Controller
{
    public function index()
    {
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $query = Renta::with(['cliente', 'venue', 'vendedor', 'detalles'])
            ->orderByDesc('id');

        if ($sucursalActivaId && Schema::hasColumn('rentas', 'sucursal_id')) {
            $query->where('sucursal_id', $sucursalActivaId);
        }

        $rentasRaw = $query->get();

        $rentas = $rentasRaw->map(function ($r) {
            return [
                'id'                    => $r->id,
                'folio'                 => $r->folio,
                'contrato_folio'        => $r->contrato_folio,
                'fecha'                 => $r->fecha?->format('Y-m-d') ?? '',
                'cliente_id'            => $r->cliente_id,
                'cliente_nombre'        => $r->cliente?->nombre ?? 'Sin cliente',
                'cliente_rfc'           => $r->cliente?->rfc ?? '',
                'cliente_direccion'     => $this->formatearDireccionCliente($r->cliente),
                'contacto_nombre'       => $r->contacto_nombre ?? '',
                'contacto_email'        => $r->contacto_email ?? '',
                'contacto_celular'      => $r->contacto_celular ?? '',
                'venue_id'              => $r->venue_id,
                'venue_nombre'          => $r->venue?->nombre ?? 'Sin venue',
                'vendedor_id'           => $r->vendedor_id,
                'vendedor_nombre'       => $r->vendedor?->nombre ?? 'Sin vendedor',
                'vendedor_email'        => $r->vendedor_email ?? '',
                'vigencia'              => $r->vigencia ?? '',
                'moneda'                => $r->moneda ?: 'MXN',
                'forma_pago'            => $r->forma_pago ?? '',
                'notas'                 => $r->notas ?? '',
                'montaje_inicio'        => $r->montaje_inicio?->format('Y-m-d\TH:i') ?? '',
                'montaje_fin'           => $r->montaje_fin?->format('Y-m-d\TH:i') ?? '',
                'ensayos_inicio'        => $r->ensayos_inicio?->format('Y-m-d\TH:i') ?? '',
                'ensayos_fin'           => $r->ensayos_fin?->format('Y-m-d\TH:i') ?? '',
                'evento_inicio'         => $r->evento_inicio?->format('Y-m-d\TH:i') ?? '',
                'evento_fin'            => $r->evento_fin?->format('Y-m-d\TH:i') ?? '',
                'desmontaje_inicio'     => $r->desmontaje_inicio?->format('Y-m-d\TH:i') ?? '',
                'desmontaje_fin'        => $r->desmontaje_fin?->format('Y-m-d\TH:i') ?? '',
                'fecha_salida'          => $r->fecha_salida?->format('Y-m-d H:i') ?? '',
                'fecha_regreso'         => $r->fecha_regreso?->format('Y-m-d H:i') ?? '',
                'subtotal'              => (float) $r->subtotal,
                'descuento'             => (float) $r->descuento,
                'importe'               => (float) $r->importe,
                'iva'                   => (float) $r->iva,
                'total'                 => (float) $r->total,
                'estatus'               => $r->estatus,
                'inventario_descontado' => (bool) $r->inventario_descontado,
                'detalles'              => $r->detalles->map(fn ($d) => [
                    'id'              => $d->id,
                    'articulo_id'     => $d->articulo_id,
                    'area_id'         => $d->area_id,
                    'area_nombre'     => $d->area_nombre ?: 'GENERAL',
                    'descripcion'     => $d->descripcion,
                    'cantidad'        => (float) $d->cantidad,
                    'dias'            => (int) $d->dias,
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

        $venues = Venue::orderBy('nombre')->get(['id', 'nombre', 'direccion']);

        $empleados = Empleado::orderBy('nombre')->get()->map(function ($e) {
            return [
                'id'     => $e->id,
                'nombre' => $e->nombre,
                'email'  => $e->email ?? $e->correo ?? '',
            ];
        });

        $columnaStock = $this->detectarColumnaStock();

        $articulos = Articulo::with('area:id,nombre')
            ->orderBy('nombre')
            ->get()
            ->map(function ($a) use ($columnaStock) {
                $precio = $a->precio_venta ?? $a->precio_renta ?? $a->precio ?? $a->costo ?? 0;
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

        $apartadosQuery = RentaApartado::with('renta:id,folio,contrato_folio')
            ->where('estatus', 'activo');

        if ($sucursalActivaId && Schema::hasColumn('renta_apartados', 'sucursal_id')) {
            $apartadosQuery->where('sucursal_id', $sucursalActivaId);
        }

        $apartadosActivos = $apartadosQuery->get()
            ->map(fn ($ap) => [
                'id'           => $ap->id,
                'renta_id'     => $ap->renta_id,
                'folio'        => $ap->renta?->contrato_folio ?: ($ap->renta?->folio ?? ''),
                'articulo_id'  => $ap->articulo_id,
                'cantidad'     => (float) $ap->cantidad,
                'fecha_inicio' => $ap->fecha_inicio?->format('Y-m-d H:i'),
                'fecha_fin'    => $ap->fecha_fin?->format('Y-m-d H:i'),
            ]);

        return Inertia::render('Rentas/Index', [
            'rentas'           => $rentas,
            'clientes'         => $clientes,
            'venues'           => $venues,
            'empleados'        => $empleados,
            'articulos'        => $articulos,
            'apartadosActivos' => $apartadosActivos,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validarRenta($request);
        [$fechaSalida, $fechaRegreso] = $this->calcularRangoFechas($validated);
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $renta = DB::transaction(function () use ($validated, $fechaSalida, $fechaRegreso, $sucursalActivaId) {
            $ultimoId = (Renta::withoutGlobalScopes()->max('id') ?? 0) + 1;
            $folio    = 'COT-' . str_pad((string) $ultimoId, 5, '0', STR_PAD_LEFT);

            $totales = $this->calcularTotales($validated['detalles'], (float) ($validated['descuento'] ?? 0));

            $renta = Renta::create([
                'sucursal_id'       => $sucursalActivaId ?: null,
                'user_id'           => Auth::id(),
                'folio'             => $folio,
                'fecha'             => now()->format('Y-m-d'),
                'cliente_id'        => $validated['cliente_id'],
                'contacto_nombre'   => $validated['contacto_nombre'] ?? null,
                'contacto_email'    => $validated['contacto_email'] ?? null,
                'contacto_celular'  => $validated['contacto_celular'] ?? null,
                'venue_id'          => $validated['venue_id'] ?? null,
                'vendedor_id'       => $validated['vendedor_id'] ?? null,
                'vendedor_email'    => $validated['vendedor_email'] ?? null,
                'vigencia'          => $validated['vigencia'] ?? null,
                'moneda'            => $validated['moneda'],
                'forma_pago'        => $validated['forma_pago'] ?? null,
                'notas'             => $validated['notas'] ?? null,
                'montaje_inicio'    => $validated['montaje_inicio'] ?? null,
                'montaje_fin'       => $validated['montaje_fin'] ?? null,
                'ensayos_inicio'    => $validated['ensayos_inicio'] ?? null,
                'ensayos_fin'       => $validated['ensayos_fin'] ?? null,
                'evento_inicio'     => $validated['evento_inicio'] ?? null,
                'evento_fin'        => $validated['evento_fin'] ?? null,
                'desmontaje_inicio' => $validated['desmontaje_inicio'] ?? null,
                'desmontaje_fin'    => $validated['desmontaje_fin'] ?? null,
                'fecha_salida'      => $fechaSalida,
                'fecha_regreso'     => $fechaRegreso,
                'subtotal'          => $totales['subtotal'],
                'descuento'         => $totales['descuento'],
                'importe'           => $totales['importe'],
                'iva'               => $totales['iva'],
                'total'             => $totales['total'],
                'estatus'           => 'cotizacion',
            ]);

            foreach ($validated['detalles'] as $item) {
                $sub = round((float) $item['cantidad'] * (int) $item['dias'] * (float) $item['precio_unitario'], 2);
                $renta->detalles()->create([
                    'articulo_id'     => $item['articulo_id'],
                    'area_id'         => $item['area_id'] ?? null,
                    'area_nombre'     => $item['area_nombre'] ?? 'GENERAL',
                    'descripcion'     => $item['descripcion'],
                    'cantidad'        => $item['cantidad'],
                    'dias'            => $item['dias'],
                    'precio_unitario' => $item['precio_unitario'],
                    'subtotal'        => $sub,
                ]);
            }

            CalendarioSyncService::sincronizarRenta($renta->fresh(['cliente', 'venue']));

            return $renta;
        });

        return back()->with('success', "Cotización {$renta->folio} guardada correctamente (estatus: Cotización, aún sin descontar inventario).");
    }

    public function update(Request $request, Renta $renta)
    {
        if ($renta->estatus !== 'cotizacion') {
            return back()->withErrors([
                'estatus' => 'Solo se pueden editar cotizaciones que aún no se han convertido en Contrato.',
            ]);
        }

        $validated = $this->validarRenta($request);
        [$fechaSalida, $fechaRegreso] = $this->calcularRangoFechas($validated);

        DB::transaction(function () use ($renta, $validated, $fechaSalida, $fechaRegreso) {
            $totales = $this->calcularTotales($validated['detalles'], (float) ($validated['descuento'] ?? 0));

            $renta->update([
                'cliente_id'        => $validated['cliente_id'],
                'contacto_nombre'   => $validated['contacto_nombre'] ?? null,
                'contacto_email'    => $validated['contacto_email'] ?? null,
                'contacto_celular'  => $validated['contacto_celular'] ?? null,
                'venue_id'          => $validated['venue_id'] ?? null,
                'vendedor_id'       => $validated['vendedor_id'] ?? null,
                'vendedor_email'    => $validated['vendedor_email'] ?? null,
                'vigencia'          => $validated['vigencia'] ?? null,
                'moneda'            => $validated['moneda'],
                'forma_pago'        => $validated['forma_pago'] ?? null,
                'notas'             => $validated['notas'] ?? null,
                'montaje_inicio'    => $validated['montaje_inicio'] ?? null,
                'montaje_fin'       => $validated['montaje_fin'] ?? null,
                'ensayos_inicio'    => $validated['ensayos_inicio'] ?? null,
                'ensayos_fin'       => $validated['ensayos_fin'] ?? null,
                'evento_inicio'     => $validated['evento_inicio'] ?? null,
                'evento_fin'        => $validated['evento_fin'] ?? null,
                'desmontaje_inicio' => $validated['desmontaje_inicio'] ?? null,
                'desmontaje_fin'    => $validated['desmontaje_fin'] ?? null,
                'fecha_salida'      => $fechaSalida,
                'fecha_regreso'     => $fechaRegreso,
                'subtotal'          => $totales['subtotal'],
                'descuento'         => $totales['descuento'],
                'importe'           => $totales['importe'],
                'iva'               => $totales['iva'],
                'total'             => $totales['total'],
            ]);

            $renta->detalles()->delete();
            foreach ($validated['detalles'] as $item) {
                $sub = round((float) $item['cantidad'] * (int) $item['dias'] * (float) $item['precio_unitario'], 2);
                $renta->detalles()->create([
                    'articulo_id'     => $item['articulo_id'],
                    'area_id'         => $item['area_id'] ?? null,
                    'area_nombre'     => $item['area_nombre'] ?? 'GENERAL',
                    'descripcion'     => $item['descripcion'],
                    'cantidad'        => $item['cantidad'],
                    'dias'            => $item['dias'],
                    'precio_unitario' => $item['precio_unitario'],
                    'subtotal'        => $sub,
                ]);
            }
        });

        return back()->with('success', "Cotización {$renta->folio} actualizada correctamente.");
    }

    public function generarContrato(Renta $renta)
    {
        if ($renta->estatus !== 'cotizacion') {
            return back()->withErrors([
                'contrato' => 'Esta renta ya cuenta con un contrato generado o está cerrada.',
            ]);
        }

        if (!$renta->fecha_salida || !$renta->fecha_regreso) {
            return back()->withErrors([
                'contrato' => 'Debes capturar al menos la fecha/hora de inicio y fin (Montaje, Ensayos, Evento o Desmontaje) para poder apartar el equipo por fechas.',
            ]);
        }

        $renta->load('detalles');
        if ($renta->detalles->isEmpty()) {
            return back()->withErrors([
                'contrato' => 'La cotización no tiene equipos agregados.',
            ]);
        }

        $columnaStock = $this->detectarColumnaStock();

        DB::transaction(function () use ($renta, $columnaStock) {
            $requeridosPorArticulo = [];
            foreach ($renta->detalles as $det) {
                $requeridosPorArticulo[$det->articulo_id] = ($requeridosPorArticulo[$det->articulo_id] ?? 0) + (float) $det->cantidad;
            }

            $erroresStock = [];

            foreach ($requeridosPorArticulo as $articuloId => $cantRequerida) {
                $articulo = Articulo::lockForUpdate()->findOrFail($articuloId);
                $stockActual = $columnaStock ? (float) ($articulo->{$columnaStock} ?? 0) : 0;

                $apartadoTraslapado = (float) RentaApartado::where('articulo_id', $articuloId)
                    ->where('estatus', 'activo')
                    ->where('fecha_inicio', '<=', $renta->fecha_regreso)
                    ->where('fecha_fin', '>=', $renta->fecha_salida)
                    ->sum('cantidad');

                if ($stockActual < $cantRequerida) {
                    $erroresStock[] = "• {$articulo->nombre}: se requieren {$cantRequerida}, disponibles en almacén: {$stockActual}"
                        . ($apartadoTraslapado > 0 ? " (además hay {$apartadoTraslapado} apartados en otro evento en esas fechas)." : ".");
                }
            }

            if (!empty($erroresStock)) {
                throw ValidationException::withMessages([
                    'contrato' => "No hay suficiente equipo disponible para generar el contrato:\n" . implode("\n", $erroresStock),
                ]);
            }

            foreach ($requeridosPorArticulo as $articuloId => $cantRequerida) {
                $articulo = Articulo::lockForUpdate()->findOrFail($articuloId);

                if ($columnaStock) {
                    $nuevoStock = max(0, (float) ($articulo->{$columnaStock} ?? 0) - $cantRequerida);
                    $articulo->update([$columnaStock => $nuevoStock]);
                }

                RentaApartado::create([
                    'sucursal_id'  => $renta->sucursal_id,
                    'renta_id'     => $renta->id,
                    'articulo_id'  => $articuloId,
                    'cantidad'     => $cantRequerida,
                    'fecha_inicio' => $renta->fecha_salida,
                    'fecha_fin'    => $renta->fecha_regreso,
                    'estatus'      => 'activo',
                ]);
            }

            $contratoFolio = 'CTR-' . str_pad((string) $renta->id, 5, '0', STR_PAD_LEFT);

            $renta->update([
                'estatus'               => 'contrato',
                'contrato_folio'        => $contratoFolio,
                'contrato_generado_at'  => now(),
                'inventario_descontado' => true,
            ]);
        });

        $renta->refresh();
        $rangoTxt = $renta->fecha_salida->format('d/m/Y H:i') . ' al ' . $renta->fecha_regreso->format('d/m/Y H:i');

        return back()->with(
            'success',
            "Contrato {$renta->contrato_folio} generado. Se descontó el equipo del inventario y quedó apartado del {$rangoTxt}."
        );
    }

    public function devolverEquipo(Renta $renta)
    {
        if ($renta->estatus !== 'contrato' || !$renta->inventario_descontado) {
            return back()->withErrors([
                'contrato' => 'Esta renta no tiene equipo pendiente de devolución.',
            ]);
        }

        $columnaStock = $this->detectarColumnaStock();

        DB::transaction(function () use ($renta, $columnaStock) {
            $apartados = RentaApartado::where('renta_id', $renta->id)
                ->where('estatus', 'activo')
                ->get();

            foreach ($apartados as $ap) {
                if ($columnaStock) {
                    $articulo = Articulo::lockForUpdate()->find($ap->articulo_id);
                    if ($articulo) {
                        $articulo->update([
                            $columnaStock => (float) ($articulo->{$columnaStock} ?? 0) + (float) $ap->cantidad,
                        ]);
                    }
                }
                $ap->update(['estatus' => 'devuelto']);
            }

            $renta->update([
                'estatus'               => 'devuelta',
                'inventario_descontado' => false,
            ]);
        });

        return back()->with('success', "Equipo de {$renta->contrato_folio} reintegrado al inventario y apartado liberado.");
    }

    public function copiar(Renta $renta)
    {
        $renta->load('detalles');
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $nuevaRenta = DB::transaction(function () use ($renta, $sucursalActivaId) {
            $ultimoId = (Renta::withoutGlobalScopes()->max('id') ?? 0) + 1;
            $folio    = 'COT-' . str_pad((string) $ultimoId, 5, '0', STR_PAD_LEFT);

            $copia = $renta->replicate([
                'folio',
                'fecha',
                'estatus',
                'contrato_folio',
                'contrato_generado_at',
                'inventario_descontado',
                'facturada',
            ]);

            $copia->sucursal_id           = $sucursalActivaId ?: $renta->sucursal_id;
            $copia->folio                 = $folio;
            $copia->fecha                 = now()->format('Y-m-d');
            $copia->user_id               = Auth::id();
            $copia->estatus               = 'cotizacion';
            $copia->contrato_folio        = null;
            $copia->contrato_generado_at  = null;
            $copia->inventario_descontado = false;
            $copia->facturada             = false;
            $copia->save();

            foreach ($renta->detalles as $det) {
                $copia->detalles()->create([
                    'articulo_id'     => $det->articulo_id,
                    'area_id'         => $det->area_id,
                    'area_nombre'     => $det->area_nombre,
                    'descripcion'     => $det->descripcion,
                    'cantidad'        => $det->cantidad,
                    'dias'            => $det->dias,
                    'precio_unitario' => $det->precio_unitario,
                    'subtotal'        => $det->subtotal,
                ]);
            }

            return $copia;
        });

        return back()->with('success', "Cotización copiada correctamente con el folio {$nuevaRenta->folio}.");
    }

    public function destroy(Renta $renta)
    {
        $columnaStock = $this->detectarColumnaStock();

        DB::transaction(function () use ($renta, $columnaStock) {
            if ($renta->inventario_descontado) {
                $apartados = RentaApartado::where('renta_id', $renta->id)
                    ->where('estatus', 'activo')
                    ->get();

                foreach ($apartados as $ap) {
                    if ($columnaStock) {
                        $articulo = Articulo::lockForUpdate()->find($ap->articulo_id);
                        if ($articulo) {
                            $articulo->update([
                                $columnaStock => (float) ($articulo->{$columnaStock} ?? 0) + (float) $ap->cantidad,
                            ]);
                        }
                    }
                    $ap->update(['estatus' => 'cancelado']);
                }
            }

            CalendarioSyncService::eliminarPorOrigen('renta', $renta->id, $renta->folio ?? null);
            $renta->delete();
        });

        return back()->with('success', 'Registro de renta eliminado correctamente.');
    }

    public function generarPdf(Renta $renta)
    {
        $renta->load(['cliente', 'venue', 'vendedor', 'detalles']);

        $grupos = $renta->detalles->groupBy(fn ($d) => $d->area_nombre ?: 'GENERAL');

        $pdf = Pdf::loadView('pdf.renta', [
            'renta'     => $renta,
            'grupos'    => $grupos,
            'direccion' => $this->formatearDireccionCliente($renta->cliente),
        ])->setPaper('letter', 'portrait');

        $nombreArchivo = ($renta->contrato_folio ?: $renta->folio) . '.pdf';

        return $pdf->stream($nombreArchivo);
    }

    private function validarRenta(Request $request): array
    {
        return $request->validate([
            'cliente_id'                 => 'required|exists:clientes,id',
            'contacto_nombre'            => 'nullable|string|max:150',
            'contacto_email'             => 'nullable|string|max:150',
            'contacto_celular'           => 'nullable|string|max:50',
            'venue_id'                   => 'nullable|exists:venues,id',
            'vendedor_id'                => 'nullable|exists:empleados,id',
            'vendedor_email'             => 'nullable|string|max:150',
            'vigencia'                   => 'nullable|string|max:100',
            'moneda'                     => 'required|in:MXN,USD',
            'forma_pago'                 => 'nullable|string|max:255',
            'notas'                      => 'nullable|string',
            'montaje_inicio'             => 'nullable|date',
            'montaje_fin'                => 'nullable|date',
            'ensayos_inicio'             => 'nullable|date',
            'ensayos_fin'                => 'nullable|date',
            'evento_inicio'              => 'nullable|date',
            'evento_fin'                 => 'nullable|date',
            'desmontaje_inicio'          => 'nullable|date',
            'desmontaje_fin'             => 'nullable|date',
            'descuento'                  => 'nullable|numeric|min:0',
            'detalles'                   => 'required|array|min:1',
            'detalles.*.articulo_id'     => 'required|exists:articulos,id',
            'detalles.*.area_id'         => 'nullable|integer',
            'detalles.*.area_nombre'     => 'nullable|string|max:150',
            'detalles.*.descripcion'     => 'required|string|max:255',
            'detalles.*.cantidad'        => 'required|numeric|min:0.01',
            'detalles.*.dias'            => 'required|integer|min:1',
            'detalles.*.precio_unitario' => 'required|numeric|min:0',
        ], [
            'cliente_id.required' => 'Debes seleccionar un cliente.',
            'detalles.required'   => 'Debes agregar al menos un artículo a la cotización.',
            'detalles.min'        => 'Debes agregar al menos un artículo a la cotización.',
        ]);
    }

    private function calcularRangoFechas(array $data): array
    {
        $campos = [
            'montaje_inicio',
            'montaje_fin',
            'ensayos_inicio',
            'ensayos_fin',
            'evento_inicio',
            'evento_fin',
            'desmontaje_inicio',
            'desmontaje_fin',
        ];

        $fechas = [];
        foreach ($campos as $campo) {
            if (!empty($data[$campo])) {
                $fechas[] = Carbon::parse($data[$campo]);
            }
        }

        if (empty($fechas)) {
            return [null, null];
        }

        usort($fechas, fn (Carbon $a, Carbon $b) => $a->timestamp <=> $b->timestamp);

        return [$fechas[0], end($fechas)];
    }

    private function calcularTotales(array $detalles, float $descuento): array
    {
        $subtotal = 0;
        foreach ($detalles as $item) {
            $subtotal += round((float) $item['cantidad'] * (int) $item['dias'] * (float) $item['precio_unitario'], 2);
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