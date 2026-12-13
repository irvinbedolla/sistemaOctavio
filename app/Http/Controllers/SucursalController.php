<?php

namespace App\Http\Controllers;

use App\Models\Empresa;
use App\Models\Sucursal;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SucursalController extends Controller
{
    public function index(Request $request)
    {
        // Toma la empresa activa de sesión o la primera disponible
        $empresaId = $request->session()->get('empresa_activa_id')
            ?? $request->session()->get('empresa_id')
            ?? Empresa::value('id');

        $sucursales = Sucursal::with('empresa:id,nombre_comercial,rfc')
            ->when($empresaId, fn ($q) => $q->where('empresa_id', $empresaId))
            ->orderBy('nombre')
            ->get();

        return Inertia::render('Catalogos/Sucursales', [
            'sucursales' => $sucursales,
            'empresas' => Empresa::orderBy('nombre_comercial')->get(['id', 'nombre_comercial', 'rfc']),
            'empresaActivaId' => $empresaId,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'empresa_id' => 'required|exists:empresas,id',
            'nombre'     => 'required|string|max:120',
            'codigo'     => 'nullable|string|max:20',
            'ciudad'     => 'nullable|string|max:120',
            'direccion'  => 'nullable|string|max:255',
            'telefono'   => 'nullable|string|max:30',
            'activo'     => 'boolean',
        ]);

        Sucursal::create($validated);

        return back()->with('success', 'Sucursal creada correctamente.');
    }

    public function update(Request $request, Sucursal $sucursal)
    {
        $validated = $request->validate([
            'empresa_id' => 'required|exists:empresas,id',
            'nombre'     => 'required|string|max:120',
            'codigo'     => 'nullable|string|max:20',
            'ciudad'     => 'nullable|string|max:120',
            'direccion'  => 'nullable|string|max:255',
            'telefono'   => 'nullable|string|max:30',
            'activo'     => 'boolean',
        ]);

        $sucursal->update($validated);

        return back()->with('success', 'Sucursal actualizada correctamente.');
    }

    public function destroy(Sucursal $sucursal)
    {
        // Si estaba seleccionada en sesión, limpiarla
        if (session('sucursal_activa_id') == $sucursal->id) {
            session()->forget('sucursal_activa_id');
        }

        $sucursal->delete();

        return back()->with('success', 'Sucursal eliminada correctamente.');
    }
}