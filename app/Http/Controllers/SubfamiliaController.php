<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Subfamilia;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SubfamiliaController extends Controller
{
    public function index()
    {
        return Inertia::render('Catalogos/Subfamilias', [
            'subfamilias' => Subfamilia::with('familia.area')->orderBy('nombre')->get(),
            'areas'       => Area::with(['familias' => fn($q) => $q->orderBy('nombre')])->orderBy('nombre')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'familia_id'  => 'required|exists:familias,id',
            'clave'       => 'required|string|max:50|unique:subfamilias,clave',
            'nombre'      => 'required|string|max:255',
            'descripcion' => 'nullable|string|max:255',
        ]);

        Subfamilia::create($request->only('familia_id', 'clave', 'nombre', 'descripcion'));
        return redirect()->back();
    }

    public function update(Request $request, Subfamilia $subfamilia)
    {
        $request->validate([
            'familia_id'  => 'required|exists:familias,id',
            'clave'       => 'required|string|max:50|unique:subfamilias,clave,' . $subfamilia->id,
            'nombre'      => 'required|string|max:255',
            'descripcion' => 'nullable|string|max:255',
        ]);

        $subfamilia->update($request->only('familia_id', 'clave', 'nombre', 'descripcion'));
        return redirect()->back();
    }

    public function destroy(Subfamilia $subfamilia)
    {
        $subfamilia->delete();
        return redirect()->back();
    }
}