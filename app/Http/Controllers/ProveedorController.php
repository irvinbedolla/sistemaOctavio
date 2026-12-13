<?php

namespace App\Http\Controllers;

use App\Models\Proveedor;
use App\Models\Area;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProveedorController extends Controller
{
    public function index()
    {
        return Inertia::render('Catalogos/Proveedores', [
            'proveedores' => Proveedor::with(['area:id,nombre', 'comprador:id,name'])
                ->orderBy('razon_social')
                ->get(),
            'areas' => Area::orderBy('nombre')->get(['id', 'nombre']),
            'usuarios' => User::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'razon_social' => 'required|string|max:255',
            'tipo_proveedor' => 'required|in:Nacional,Internacional,Ambos',
            'rfc' => 'nullable|string|max:15',
            'descuento' => 'nullable|numeric|min:0|max:100',
            'linea_credito' => 'nullable|numeric|min:0',
            'dias_credito' => 'nullable|integer|min:0',
        ]);

        $data = $request->all();
        $data['descuento'] = $request->input('descuento') ?: 0;
        $data['linea_credito'] = $request->input('linea_credito') ?: 0;
        $data['dias_credito'] = $request->input('dias_credito') ?: 0;

        Proveedor::create($data);

        return back()->with('success', 'Proveedor registrado correctamente.');
    }

    public function update(Request $request, Proveedor $proveedor)
    {
        $request->validate([
            'razon_social' => 'required|string|max:255',
            'tipo_proveedor' => 'required|in:Nacional,Internacional,Ambos',
            'rfc' => 'nullable|string|max:15',
            'descuento' => 'nullable|numeric|min:0|max:100',
            'linea_credito' => 'nullable|numeric|min:0',
            'dias_credito' => 'nullable|integer|min:0',
        ]);

        $data = $request->all();
        $data['descuento'] = $request->input('descuento') ?: 0;
        $data['linea_credito'] = $request->input('linea_credito') ?: 0;
        $data['dias_credito'] = $request->input('dias_credito') ?: 0;

        $proveedor->update($data);

        return back()->with('success', 'Proveedor actualizado correctamente.');
    }

    public function destroy(Proveedor $proveedor)
    {
        $proveedor->delete();

        return back()->with('success', 'Proveedor eliminado.');
    }
}