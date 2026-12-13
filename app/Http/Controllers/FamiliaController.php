<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Familia;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FamiliaController extends Controller
{
    public function index()
    {
        return Inertia::render('Catalogos/Familias', [
            'familias' => Familia::with('area')->withCount('subfamilias')->orderBy('nombre')->get(),
            'areas'    => Area::where('activo', true)->orderBy('nombre')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'area_id'     => 'required|exists:areas,id',
            'clave'       => 'required|string|max:50|unique:familias,clave',
            'nombre'      => 'required|string|max:255',
            'descripcion' => 'nullable|string|max:255',
        ]);

        Familia::create($request->only('area_id', 'clave', 'nombre', 'descripcion'));
        return redirect()->back();
    }

    public function update(Request $request, Familia $familia)
    {
        $request->validate([
            'area_id'     => 'required|exists:areas,id',
            'clave'       => 'required|string|max:50|unique:familias,clave,' . $familia->id,
            'nombre'      => 'required|string|max:255',
            'descripcion' => 'nullable|string|max:255',
        ]);

        $familia->update($request->only('area_id', 'clave', 'nombre', 'descripcion'));
        return redirect()->back();
    }

    public function destroy(Familia $familia)
    {
        if ($familia->subfamilias()->exists()) {
            return redirect()->back()->withErrors(['error' => 'No puedes eliminar esta familia porque tiene subfamilias asociadas.']);
        }
        $familia->delete();
        return redirect()->back();
    }
}