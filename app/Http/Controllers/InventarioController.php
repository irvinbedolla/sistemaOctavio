<?php

namespace App\Http\Controllers;

use App\Models\Articulo;
use App\Models\Area;
use App\Models\CompraDetalle;
use App\Models\Familia;
use App\Models\Subfamilia;
use App\Models\UnidadMetrica;
use App\Models\Almacen;
use App\Models\Ubicacion;
use App\Models\Proveedor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class InventarioController extends Controller
{
    public function index()
    {
        return Inertia::render('Inventario/Index', [
            'articulos' => Articulo::with([
                'area:id,nombre',
                'familia:id,nombre',
                'subfamilia:id,nombre',
                'unidadMetrica:id,nombre',
                'almacen:id,nombre',
                'ubicacion:id,nombre',
            ])->orderBy('id', 'desc')->get(),
            'areas' => Area::orderBy('nombre')->get(['id', 'nombre']),
            'familias' => Familia::orderBy('nombre')->get(['id', 'nombre', 'area_id']),
            'subfamilias' => Subfamilia::orderBy('nombre')->get(['id', 'nombre', 'familia_id']),
            'unidades' => UnidadMetrica::orderBy('nombre')->get(['id', 'nombre']),
            'almacenes' => Almacen::orderBy('nombre')->get(['id', 'nombre']),
            'ubicaciones' => Ubicacion::orderBy('nombre')->get(['id', 'nombre']),
            'proveedores' => Proveedor::orderBy('razon_social')->get(['id', 'razon_social', 'nombre_comercial']),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nombre' => 'required|string|max:255',
            'tipo_articulo' => 'required|string|max:40',
            'tipo_moneda' => 'required|in:MXN,USD',
            'existencia' => 'nullable|numeric|min:0',
            'imagen' => 'nullable|mimes:jpg,jpeg,png,webp,pdf|max:8192',
            'archivo_especificaciones' => 'nullable|mimes:jpg,jpeg,png,webp,pdf|max:8192',
            'archivo_diagrama' => 'nullable|mimes:jpg,jpeg,png,webp,pdf|max:8192',
            'archivo_packing_list' => 'nullable|mimes:jpg,jpeg,png,webp,pdf|max:8192',
        ]);

        $data = $request->except([
            'imagen',
            'archivo_especificaciones',
            'archivo_diagrama',
            'archivo_packing_list',
            '_method',
        ]);
        $data = $this->normalizarMontos($data);

        $specs = $this->parsearEspecificaciones($request->input('especificaciones'));

        if ($request->hasFile('imagen')) {
            $data['imagen_path'] = $request->file('imagen')->store('inventario/articulos', 'public');
        }

        $specs = $this->procesarAdjuntosTecnicos($request, $specs);
        $data['especificaciones'] = $specs;

        Articulo::create($data);

        return back()->with('success', 'Artículo registrado correctamente en el inventario.');
    }

    public function update(Request $request, Articulo $articulo)
    {
        $request->validate([
            'nombre' => 'required|string|max:255',
            'tipo_articulo' => 'required|string|max:40',
            'tipo_moneda' => 'required|in:MXN,USD',
            'existencia' => 'nullable|numeric|min:0',
            'imagen' => 'nullable|mimes:jpg,jpeg,png,webp,pdf|max:8192',
            'archivo_especificaciones' => 'nullable|mimes:jpg,jpeg,png,webp,pdf|max:8192',
            'archivo_diagrama' => 'nullable|mimes:jpg,jpeg,png,webp,pdf|max:8192',
            'archivo_packing_list' => 'nullable|mimes:jpg,jpeg,png,webp,pdf|max:8192',
        ]);

        $data = $request->except([
            'imagen',
            'archivo_especificaciones',
            'archivo_diagrama',
            'archivo_packing_list',
            '_method',
        ]);
        $data = $this->normalizarMontos($data);

        $specs = $this->parsearEspecificaciones(
            $request->input('especificaciones'),
            $articulo->especificaciones ?? []
        );

        if ($request->hasFile('imagen')) {
            if ($articulo->imagen_path) {
                Storage::disk('public')->delete($articulo->imagen_path);
            }
            $data['imagen_path'] = $request->file('imagen')->store('inventario/articulos', 'public');
        }

        $specs = $this->procesarAdjuntosTecnicos($request, $specs);
        $data['especificaciones'] = $specs;

        $articulo->update($data);

        return back()->with('success', 'Artículo actualizado correctamente.');
    }

    /**
     * Devuelve el historial de compras (nacionales e internacionales) de un artículo específico.
     */
    public function historialCompras(Articulo $articulo)
    {
        $detalles = CompraDetalle::with(['compra.proveedor', 'compra.comprador'])
            ->where(function ($q) use ($articulo) {
                $q->where('articulo_id', $articulo->id)
                  ->orWhere('descripcion', trim($articulo->nombre));
            })
            ->whereHas('compra') // Respeta el scope global de sucursal activa en Compra
            ->get()
            ->sortByDesc(fn ($d) => ($d->compra?->fecha?->format('Y-m-d') ?? '0000-00-00') . '-' . str_pad((string) $d->compra_id, 8, '0', STR_PAD_LEFT))
            ->values();

        $movimientos = $detalles->map(function ($d) {
            $compra = $d->compra;
            $esInternacional = $compra->tipo === 'internacional';

            return [
                'id'                   => $d->id,
                'compra_id'            => $compra->id,
                'folio'                => $compra->folio,
                'tipo'                 => $compra->tipo,
                'moneda'               => $esInternacional ? 'USD' : 'MXN',
                'fecha'                => $compra->fecha?->format('Y-m-d') ?? '-',
                'proveedor'            => $compra->proveedor?->nombre_comercial ?: ($compra->proveedor?->razon_social ?? 'Sin proveedor'),
                'comprador'            => $compra->comprador?->nombre ?? 'No asignado',
                'cantidad'             => (float) $d->cantidad,
                'precio_unitario'      => (float) $d->precio_unitario,
                'descuento_porcentaje' => (float) $d->descuento_porcentaje,
                'total_linea'          => (float) $d->total_linea,
                'estatus'              => $compra->estatus,
                'inventario_aplicado'  => (bool) $compra->inventario_aplicado,
                'pdf_url'              => $esInternacional
                    ? route('compras.internacionales.pdf', $compra->id)
                    : route('compras.nacionales.pdf', $compra->id),
            ];
        });

        $validas = $movimientos->where('estatus', '!=', 'cancelada');
        $recibidas = $movimientos->where('estatus', 'recibida');
        $ultimaCompra = $validas->first();

        return response()->json([
            'articulo' => [
                'id'            => $articulo->id,
                'nombre'        => $articulo->nombre,
                'marca'         => $articulo->marca,
                'modelo'        => $articulo->modelo,
                'existencia'    => (float) ($articulo->existencia ?? 0),
                'precio_compra' => (float) ($articulo->precio_compra ?? 0),
                'tipo_moneda'   => $articulo->tipo_moneda ?? 'MXN',
            ],
            'resumen' => [
                'total_ordenes'       => $validas->count(),
                'unidades_recibidas'  => round((float) $recibidas->sum('cantidad'), 2),
                'unidades_en_transito'=> round((float) $validas->whereIn('estatus', ['pendiente', 'autorizada'])->sum('cantidad'), 2),
                'ultimo_precio'       => $ultimaCompra ? $ultimaCompra['precio_unitario'] : (float) ($articulo->precio_compra ?? 0),
                'ultima_moneda'       => $ultimaCompra ? $ultimaCompra['moneda'] : ($articulo->tipo_moneda ?? 'MXN'),
                'ultima_fecha'        => $ultimaCompra ? $ultimaCompra['fecha'] : null,
            ],
            'movimientos' => $movimientos,
        ]);
    }

    private function parsearEspecificaciones($raw, array $base = []): array
    {
        if (is_array($raw)) {
            return array_merge($base, $raw);
        }
        if (is_string($raw) && $raw !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                return array_merge($base, $decoded);
            }
        }
        return $base;
    }

    private function procesarAdjuntosTecnicos(Request $request, array $specs): array
    {
        $mapaArchivos = [
            'archivo_especificaciones' => 'especificaciones_tecnicas_path',
            'archivo_diagrama' => 'diagrama_path',
            'archivo_packing_list' => 'packing_list_path',
        ];

        foreach ($mapaArchivos as $inputName => $jsonKey) {
            if ($request->hasFile($inputName)) {
                if (!empty($specs[$jsonKey])) {
                    Storage::disk('public')->delete($specs[$jsonKey]);
                }
                $specs[$jsonKey] = $request->file($inputName)->store('inventario/documentos', 'public');
            }
        }

        return $specs;
    }

    public function destroy(Articulo $articulo)
    {
        if ($articulo->imagen_path) {
            Storage::disk('public')->delete($articulo->imagen_path);
        }
        $articulo->delete();

        return back()->with('success', 'Artículo eliminado del inventario.');
    }

    private function normalizarMontos(array $data): array
    {
        $camposNumericos = [
            'existencia',
            'precio_compra',
            'precio_venta',
            'precio_1',
            'precio_2',
            'precio_3',
            'precio_4',
            'precio_5',
        ];

        foreach ($camposNumericos as $campo) {
            $data[$campo] = isset($data[$campo]) && $data[$campo] !== '' ? $data[$campo] : 0;
        }

        return $data;
    }

    public function storeCatalogoRapido(Request $request)
    {
        $request->validate([
            'tipo' => 'required|in:area,familia,subfamilia,unidad,almacen,ubicacion',
            'nombre' => 'required|string|max:150',
            'area_id' => 'required_if:tipo,familia|nullable|integer',
            'familia_id' => 'required_if:tipo,subfamilia|nullable|integer',
            'almacen_id' => 'nullable|integer',
        ]);

        $tipo = $request->input('tipo');
        $nombre = trim($request->input('nombre'));

        $registro = match ($tipo) {
            'area' => \App\Models\Area::create(['nombre' => $nombre]),
            'familia' => \App\Models\Familia::create([
                'area_id' => $request->input('area_id'),
                'nombre' => $nombre,
            ]),
            'subfamilia' => \App\Models\Subfamilia::create([
                'familia_id' => $request->input('familia_id'),
                'nombre' => $nombre,
            ]),
            'unidad' => \App\Models\UnidadMetrica::create(['nombre' => $nombre]),
            'almacen' => \App\Models\Almacen::create(['nombre' => $nombre]),
            'ubicacion' => \App\Models\Ubicacion::create([
                'almacen_id' => $request->input('almacen_id') ?: null,
                'nombre' => $nombre,
            ]),
        };

        return response()->json([
            'ok' => true,
            'tipo' => $tipo,
            'registro' => $registro,
        ]);
    }
}