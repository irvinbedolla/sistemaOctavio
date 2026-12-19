<?php

namespace App\Http\Controllers;

use App\Models\TransporteAccesorio;
use App\Models\TransporteBitacora;
use App\Models\TransporteBitacoraDestino;
use App\Models\TransporteInventario;
use App\Models\TransporteMantenimiento;
use App\Models\TransporteVehiculo;
use App\Models\User;
use App\Services\CalendarioSyncService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class TransporteController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('Transporte/Index', [
            'tabInicial' => $request->query('tab', 'vehiculos'),
            'vehiculos' => TransporteVehiculo::latest('id')->get(),
            'inventarios' => TransporteInventario::with('vehiculo:id,pla_tra,mar_tra,mod_tra')->latest('id')->get(),
            'accesorios' => TransporteAccesorio::with('vehiculo:id,pla_tra,mar_tra,mod_tra')->latest('id')->get(),
            'bitacoras' => TransporteBitacora::with(['vehiculo:id,pla_tra,mar_tra,mod_tra', 'chofer:id,name'])->latest('id')->get(),
            'mantenimientos' => TransporteMantenimiento::with(['vehiculo:id,pla_tra,mar_tra,mod_tra', 'responsable:id,name'])->latest('id')->get(),
            'bitacoraDestinos' => TransporteBitacoraDestino::with(['vehiculo:id,pla_tra,mar_tra,mod_tra', 'responsable:id,name'])->latest('id')->get(),
            'usuarios' => User::select('id', 'name')->orderBy('name')->get(),
        ]);
    }

    private function sucursalId(Request $request)
    {
        return session('sucursal_activa_id') ?? $request->user()?->sucursal_id;
    }

    // --- 1. VEHÍCULOS + DOCUMENTACIÓN ---
    public function storeVehiculo(Request $request)
    {
        $data = $request->except(['tarjeta_circulacion', 'factura', 'poliza_seguro']);
        $data['sucursal_id'] = $this->sucursalId($request);

        foreach (['tarjeta_circulacion', 'factura', 'poliza_seguro'] as $doc) {
            if ($request->hasFile($doc)) {
                $data["{$doc}_path"] = $request->file($doc)->store('transporte/documentos', 'public');
            }
        }

        TransporteVehiculo::create($data);
        return back()->with('success', 'Vehículo registrado correctamente.');
    }

    public function updateVehiculo(Request $request, TransporteVehiculo $vehiculo)
    {
        $data = $request->except(['tarjeta_circulacion', 'factura', 'poliza_seguro', '_method']);

        foreach (['tarjeta_circulacion', 'factura', 'poliza_seguro'] as $doc) {
            if ($request->hasFile($doc)) {
                if ($vehiculo->{"{$doc}_path"}) {
                    Storage::disk('public')->delete($vehiculo->{"{$doc}_path"});
                }
                $data["{$doc}_path"] = $request->file($doc)->store('transporte/documentos', 'public');
            }
        }

        $vehiculo->update($data);
        return back()->with('success', 'Vehículo actualizado.');
    }

    public function destroyVehiculo(TransporteVehiculo $vehiculo)
    {
        $vehiculo->delete();
        return back()->with('success', 'Vehículo eliminado.');
    }

    // --- 2. INVENTARIO UNIDAD ---
    public function storeInventario(Request $request)
    {
        $data = $request->validate([
            'vehiculo_id'        => 'nullable|exists:transporte_vehiculos,id',
            'herramienta_equipo' => 'required|string|max:200',
            'estado_fisico'      => 'nullable|string|max:100',
            'cantidad'           => 'required|integer|min:1',
            'marca'              => 'nullable|string|max:100',
            'modelo'             => 'nullable|string|max:100',
            'num_serie'          => 'nullable|string|max:100',
            'notas'              => 'nullable|string',
        ]);
        $data['sucursal_id'] = $this->sucursalId($request);
        TransporteInventario::create($data);
        return back()->with('success', 'Artículo de inventario agregado.');
    }

    public function updateInventario(Request $request, TransporteInventario $inventario)
    {
        $data = $request->validate([
            'vehiculo_id'        => 'nullable|exists:transporte_vehiculos,id',
            'herramienta_equipo' => 'required|string|max:200',
            'estado_fisico'      => 'nullable|string|max:100',
            'cantidad'           => 'required|integer|min:1',
            'marca'              => 'nullable|string|max:100',
            'modelo'             => 'nullable|string|max:100',
            'num_serie'          => 'nullable|string|max:100',
            'notas'              => 'nullable|string',
        ]);
        $inventario->update($data);
        return back()->with('success', 'Inventario actualizado.');
    }

    public function destroyInventario(TransporteInventario $inventario)
    {
        $inventario->delete();
        return back()->with('success', 'Registro eliminado.');
    }

    // --- 3. ACCESORIOS ---
    public function storeAccesorio(Request $request)
    {
        $data = $request->validate([
            'vehiculo_id'    => 'nullable|exists:transporte_vehiculos,id',
            'tipo_accesorio' => 'required|string|max:200',
            'marca'          => 'nullable|string|max:100',
            'estado_fisico'  => 'nullable|string|max:100',
            'notas'          => 'nullable|string',
        ]);
        $data['sucursal_id'] = $this->sucursalId($request);
        TransporteAccesorio::create($data);
        return back()->with('success', 'Accesorio agregado.');
    }

    public function updateAccesorio(Request $request, TransporteAccesorio $accesorio)
    {
        $data = $request->validate([
            'vehiculo_id'    => 'nullable|exists:transporte_vehiculos,id',
            'tipo_accesorio' => 'required|string|max:200',
            'marca'          => 'nullable|string|max:100',
            'estado_fisico'  => 'nullable|string|max:100',
            'notas'          => 'nullable|string',
        ]);
        $accesorio->update($data);
        return back()->with('success', 'Accesorio actualizado.');
    }

    public function destroyAccesorio(TransporteAccesorio $accesorio)
    {
        $accesorio->delete();
        return back()->with('success', 'Accesorio eliminado.');
    }

    // --- 4. BITÁCORA ---
    public function storeBitacora(Request $request)
    {
        $data = $request->all();
        $data['sucursal_id'] = $this->sucursalId($request);
        TransporteBitacora::create($data);
        return back()->with('success', 'Bitácora registrada.');
    }

    public function updateBitacora(Request $request, TransporteBitacora $bitacora)
    {
        $bitacora->update($request->all());
        return back()->with('success', 'Bitácora actualizada.');
    }

    public function destroyBitacora(TransporteBitacora $bitacora)
    {
        $bitacora->delete();
        return back()->with('success', 'Bitácora eliminada.');
    }

    // --- 5. MANTENIMIENTO (CON CALENDARIO) ---
    public function storeMantenimiento(Request $request)
    {
        $data = $request->validate([
            'vehiculo_id'  => 'nullable|exists:transporte_vehiculos,id',
            'user_id'      => 'nullable|exists:users,id',
            'tipo'         => 'nullable|string|max:100',
            'actividad'    => 'required|string|max:255',
            'fecha_inicio' => 'required|date',
            'fecha_fin'    => 'nullable|date|after_or_equal:fecha_inicio',
            'hora_inicio'  => 'nullable|date_format:H:i',
            'hora_fin'     => 'nullable|date_format:H:i',
            'costo'        => 'nullable|numeric|min:0',
            'estatus'      => 'required|in:Programado,Realizado,Cancelado',
            'notas'        => 'nullable|string',
            'proveedor'    => 'nullable|string|max:200',
        ]);
        $data['sucursal_id'] = $this->sucursalId($request);
        $data['costo']       = $data['costo'] ?? 0;

        DB::transaction(function () use ($data) {
            $mant = TransporteMantenimiento::create($data);
            CalendarioSyncService::sincronizarTransporteMantenimiento($mant);
        });

        return back()->with('success', 'Mantenimiento guardado y agendado en el calendario.');
    }

    public function updateMantenimiento(Request $request, TransporteMantenimiento $mantenimiento)
    {
        $data = $request->validate([
            'vehiculo_id'  => 'nullable|exists:transporte_vehiculos,id',
            'user_id'      => 'nullable|exists:users,id',
            'tipo'         => 'nullable|string|max:100',
            'actividad'    => 'required|string|max:255',
            'fecha_inicio' => 'required|date',
            'fecha_fin'    => 'nullable|date|after_or_equal:fecha_inicio',
            'hora_inicio'  => 'nullable|date_format:H:i',
            'hora_fin'     => 'nullable|date_format:H:i',
            'costo'        => 'nullable|numeric|min:0',
            'estatus'      => 'required|in:Programado,Realizado,Cancelado',
            'notas'        => 'nullable|string',
            'proveedor' => 'nullable|string|max:200',
        ]);
        $data['costo'] = $data['costo'] ?? 0;

        DB::transaction(function () use ($mantenimiento, $data) {
            $mantenimiento->update($data);
            CalendarioSyncService::sincronizarTransporteMantenimiento($mantenimiento->fresh());
        });

        return back()->with('success', 'Mantenimiento actualizado.');
    }

    public function destroyMantenimiento(TransporteMantenimiento $mantenimiento)
    {
        DB::transaction(function () use ($mantenimiento) {
            CalendarioSyncService::eliminarTransporteMantenimiento($mantenimiento);
            $mantenimiento->delete();
        });
        return back()->with('success', 'Mantenimiento eliminado.');
    }

    // --- 6. BITÁCORA DESTINO ---
    public function storeBitacoraDestino(Request $request)
    {
        $data = $request->validate([
            'vehiculo_id'     => 'nullable|exists:transporte_vehiculos,id',
            'user_id'         => 'nullable|exists:users,id',
            'destino'         => 'required|string|max:255',
            'ruta'            => 'nullable|string|max:255',
            'casetas'         => 'nullable|string|max:255',
            'costo'           => 'nullable|numeric|min:0',
            'paradas'         => 'nullable|string|max:255',
            'kilometraje'     => 'nullable|string|max:100',
            'tiempo_estimado' => 'nullable|string|max:100',
            'fecha'           => 'nullable|date',
            'estatus'         => 'nullable|string|max:50',
            'notas'           => 'nullable|string',
        ]);
        $data['sucursal_id'] = $this->sucursalId($request);
        TransporteBitacoraDestino::create($data);
        return back()->with('success', 'Bitácora de destino guardada.');
    }

    public function updateBitacoraDestino(Request $request, TransporteBitacoraDestino $bitacoraDestino)
    {
        $data = $request->validate([
            'vehiculo_id'     => 'nullable|exists:transporte_vehiculos,id',
            'user_id'         => 'nullable|exists:users,id',
            'destino'         => 'required|string|max:255',
            'ruta'            => 'nullable|string|max:255',
            'casetas'         => 'nullable|string|max:255',
            'costo'           => 'nullable|numeric|min:0',
            'paradas'         => 'nullable|string|max:255',
            'kilometraje'     => 'nullable|string|max:100',
            'tiempo_estimado' => 'nullable|string|max:100',
            'fecha'           => 'nullable|date',
            'estatus'         => 'nullable|string|max:50',
            'notas'           => 'nullable|string',
        ]);
        $bitacoraDestino->update($data);
        return back()->with('success', 'Bitácora de destino actualizada.');
    }

    public function destroyBitacoraDestino(TransporteBitacoraDestino $bitacoraDestino)
    {
        $bitacoraDestino->delete();
        return back()->with('success', 'Registro eliminado.');
    }
}