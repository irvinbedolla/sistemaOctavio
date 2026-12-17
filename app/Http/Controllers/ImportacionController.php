<?php

namespace App\Http\Controllers;

use App\Models\Compra;
use App\Models\Importacion;
use App\Models\Proveedor;
use App\Services\CalendarioSyncService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ImportacionController extends Controller
{
    public function index(Request $request)
    {
        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        // 1. Listado de importaciones con sus relaciones
        $query = Importacion::with(['compra.proveedor', 'companiaLogistica'])
            ->orderByDesc('id');

        if ($sucursalActivaId && Schema::hasColumn('importaciones', 'sucursal_id')) {
            $query->where('sucursal_id', $sucursalActivaId);
        }

        $importaciones = $query->get()->map(function (Importacion $imp) {
            $compra = $imp->compra;
            $proveedorCompra = $compra?->proveedor?->nombre_comercial
                ?: ($compra?->proveedor?->razon_social ?? 'Sin proveedor');

            $origen = $imp->origen
                ?: ($compra?->proveedor?->pais ?? $compra?->origen ?? 'Internacional');

            $equipo = $imp->equipo_resumen
                ?: ($compra?->notas ?? $compra?->concepto ?? "Orden {$compra?->folio}");

            $logisticaNombre = $imp->companiaLogistica?->nombre_comercial
                ?: ($imp->companiaLogistica?->razon_social
                ?? $imp->compania_logistica_nombre
                ?? '-');

            return [
                'id'                      => $imp->id,
                'folio'                   => $imp->folio,
                'fecha'                   => $imp->fecha?->format('Y-m-d') ?? '',
                'compra_id'               => $imp->compra_id,
                'compra_folio'            => $compra?->folio ?? "OC-{$imp->compra_id}",
                'pedimento'               => $imp->pedimento ?? '',
                'fecha_pedimento'         => $imp->fecha_pedimento?->format('Y-m-d') ?? '',
                'fecha_llegada_estimada'  => $imp->fecha_llegada_estimada?->format('Y-m-d') ?? '',
                'proveedor'               => $proveedorCompra,
                'origen'                  => $origen,
                'equipo_resumen'          => $equipo,
                'compania_flete'          => $imp->compania_flete ?? '',
                'logistica_proveedor_id'  => $imp->logistica_proveedor_id ?? '',
                'compania_logistica'      => $logisticaNombre,
                'estatus'                 => $imp->estatus ?: 'en_transito',
                'documento_pedimento_url' => $imp->documento_pedimento
                    ? Storage::url($imp->documento_pedimento)
                    : null,
                'documento_guia_url'      => $imp->documento_guia
                    ? Storage::url($imp->documento_guia)
                    : null,
                'observaciones'           => $imp->observaciones ?? '',
            ];
        });

        // 2. Órdenes de Compra Internacionales disponibles para vincular
        $comprasInternacionales = Compra::with('proveedor')
            ->whereRaw("LOWER(tipo) IN ('internacional', 'ci')")
            ->orderByDesc('id')
            ->get()
            ->map(function (Compra $c) {
                $provNombre = $c->proveedor?->nombre_comercial
                    ?: ($c->proveedor?->razon_social ?? 'Sin proveedor');
                $pais = $c->proveedor?->pais ?? $c->origen ?? '';

                return [
                    'id'        => $c->id,
                    'folio'     => $c->folio ?: "OC-{$c->id}",
                    'fecha'     => $c->fecha?->format('Y-m-d') ?? '',
                    'proveedor' => $provNombre,
                    'origen'    => $pais,
                    'resumen'   => $c->notas ?? $c->concepto ?? '',
                    'total'     => (float) $c->total,
                    'moneda'    => $c->moneda ?: 'USD',
                ];
            });

        // 3. Catálogo de proveedores ordenado por nombre comercial / razón social
        $proveedores = Proveedor::orderByRaw('COALESCE(NULLIF(nombre_comercial, ""), razon_social) ASC')
            ->get()
            ->map(fn ($p) => [
                'id'     => $p->id,
                'nombre' => $p->nombre_comercial ?: $p->razon_social,
            ]);

        // 4. Folio siguiente sugerido
        $ultimoId = (int) Importacion::max('id');
        $folioSiguiente = 'IMP-' . str_pad((string) ($ultimoId + 1), 4, '0', STR_PAD_LEFT);

        return Inertia::render('Importaciones/Index', [
            'importaciones'          => $importaciones,
            'comprasInternacionales' => $comprasInternacionales,
            'proveedores'            => $proveedores,
            'folioSiguiente'         => $folioSiguiente,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'fecha'                  => 'required|date',
            'compra_id'              => 'required|exists:compras,id',
            'pedimento'              => 'nullable|string|max:80',
            'fecha_pedimento'        => 'nullable|date',
            'fecha_llegada_estimada' => 'nullable|date',
            'origen'                 => 'nullable|string|max:120',
            'equipo_resumen'         => 'nullable|string|max:255',
            'compania_flete'         => 'nullable|string|max:150',
            'logistica_proveedor_id' => 'nullable|exists:proveedores,id',
            'estatus'                => 'required|in:en_transito,en_aduana,liberada,entregada',
            'observaciones'          => 'nullable|string|max:1000',
            'documento_pedimento'    => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240',
            'documento_guia'         => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240',
        ]);

        $ultimoId = (int) Importacion::max('id');
        $folio    = 'IMP-' . str_pad((string) ($ultimoId + 1), 4, '0', STR_PAD_LEFT);

        $rutaPedimento = $request->hasFile('documento_pedimento')
            ? $request->file('documento_pedimento')->store('importaciones/pedimentos', 'public')
            : null;

        $rutaGuia = $request->hasFile('documento_guia')
            ? $request->file('documento_guia')->store('importaciones/guias', 'public')
            : null;

        $sucursalActivaId = session('sucursal_activa_id') ?: auth()->user()?->sucursal_id;

        $importacion = Importacion::create([
            'sucursal_id'            => $sucursalActivaId ?: null,
            'folio'                  => $folio,
            'fecha'                  => $validated['fecha'],
            'compra_id'              => $validated['compra_id'],
            'pedimento'              => $validated['pedimento'] ?? null,
            'fecha_pedimento'        => $validated['fecha_pedimento'] ?? null,
            'fecha_llegada_estimada' => $validated['fecha_llegada_estimada'] ?? null,
            'origen'                 => $validated['origen'] ?? null,
            'equipo_resumen'         => $validated['equipo_resumen'] ?? null,
            'compania_flete'         => $validated['compania_flete'] ?? null,
            'logistica_proveedor_id' => $validated['logistica_proveedor_id'] ?: null,
            'estatus'                => $validated['estatus'],
            'documento_pedimento'    => $rutaPedimento,
            'documento_guia'         => $rutaGuia,
            'observaciones'          => $validated['observaciones'] ?? null,
        ]);

        CalendarioSyncService::sincronizarImportacion($importacion->fresh(['compra.proveedor', 'companiaLogistica']));

        return back()->with('success', "Importación {$folio} registrada correctamente.");
    }

    public function update(Request $request, Importacion $importacion)
    {
        $validated = $request->validate([
            'fecha'                  => 'required|date',
            'compra_id'              => 'required|exists:compras,id',
            'pedimento'              => 'nullable|string|max:80',
            'fecha_pedimento'        => 'nullable|date',
            'fecha_llegada_estimada' => 'nullable|date',
            'origen'                 => 'nullable|string|max:120',
            'equipo_resumen'         => 'nullable|string|max:255',
            'compania_flete'         => 'nullable|string|max:150',
            'logistica_proveedor_id' => 'nullable|exists:proveedores,id',
            'estatus'                => 'required|in:en_transito,en_aduana,liberada,entregada',
            'observaciones'          => 'nullable|string|max:1000',
            'documento_pedimento'    => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240',
            'documento_guia'         => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240',
        ]);

        $datos = [
            'fecha'                  => $validated['fecha'],
            'compra_id'              => $validated['compra_id'],
            'pedimento'              => $validated['pedimento'] ?? null,
            'fecha_pedimento'        => $validated['fecha_pedimento'] ?? null,
            'fecha_llegada_estimada' => $validated['fecha_llegada_estimada'] ?? null,
            'origen'                 => $validated['origen'] ?? null,
            'equipo_resumen'         => $validated['equipo_resumen'] ?? null,
            'compania_flete'         => $validated['compania_flete'] ?? null,
            'logistica_proveedor_id' => $validated['logistica_proveedor_id'] ?: null,
            'estatus'                => $validated['estatus'],
            'observaciones'          => $validated['observaciones'] ?? null,
        ];

        if ($request->hasFile('documento_pedimento')) {
            if ($importacion->documento_pedimento) {
                Storage::disk('public')->delete($importacion->documento_pedimento);
            }
            $datos['documento_pedimento'] = $request->file('documento_pedimento')
                ->store('importaciones/pedimentos', 'public');
        }

        if ($request->hasFile('documento_guia')) {
            if ($importacion->documento_guia) {
                Storage::disk('public')->delete($importacion->documento_guia);
            }
            $datos['documento_guia'] = $request->file('documento_guia')
                ->store('importaciones/guias', 'public');
        }

        $importacion->update($datos);
        CalendarioSyncService::sincronizarImportacion($importacion->fresh(['compra.proveedor', 'companiaLogistica']));

        return back()->with('success', "Importación {$importacion->folio} actualizada.");
    }

    public function destroy(Importacion $importacion)
    {
        if ($importacion->documento_pedimento) {
            Storage::disk('public')->delete($importacion->documento_pedimento);
        }
        if ($importacion->documento_guia) {
            Storage::disk('public')->delete($importacion->documento_guia);
        }

        $folio = $importacion->folio;
        CalendarioSyncService::eliminarPorOrigen('importacion', $importacion->id, $folio);
        $importacion->delete();

        return back()->with('success', "Importación {$folio} eliminada.");
    }
}