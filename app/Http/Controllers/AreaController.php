<?php

namespace App\Http\Controllers;

use App\Models\Area;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AreaController extends Controller
{
    public function index()
    {
        return Inertia::render('Catalogos/Areas', [
            'areas' => Area::withCount('familias')->orderBy('nombre')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nombre'      => 'required|string|max:255|unique:areas,nombre',
            'descripcion' => 'nullable|string|max:255',
        ]);

        Area::create($request->only('nombre', 'descripcion'));
        return redirect()->back();
    }

    public function update(Request $request, Area $area)
    {
        $request->validate([
            'nombre'      => 'required|string|max:255|unique:areas,nombre,' . $area->id,
            'descripcion' => 'nullable|string|max:255',
        ]);

        $area->update($request->only('nombre', 'descripcion'));
        return redirect()->back();
    }

    public function destroy(Area $area)
    {
        if ($area->familias()->exists()) {
            return redirect()->back()->withErrors(['error' => 'No puedes eliminar esta área porque tiene familias asociadas.']);
        }
        $area->delete();
        return redirect()->back();
    }
}