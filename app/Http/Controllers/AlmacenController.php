<?php

namespace App\Http\Controllers;

use App\Models\Almacen;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AlmacenController extends Controller
{
    public function index()
    {
        return Inertia::render('Catalogos/Almacenes', [
            'almacenes' => Almacen::orderBy('nombre')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'clave' => 'required|string|max:50|unique:almacenes,clave',
            'nombre' => 'required|string|max:255',
            'tipo_almacen' => 'nullable|string|max:150',
            'ubicacion' => 'nullable|string|max:255',
            'direccion' => 'nullable|string|max:255',
            'pdf' => 'nullable|mimes:pdf|max:10240',
        ]);

        $data = $request->except(['pdf', '_method']);

        if ($request->hasFile('pdf')) {
            $data['pdf_path'] = $request->file('pdf')->store('almacenes/pdfs', 'public');
        }

        Almacen::create($data);

        return back()->with('success', 'Almacén registrado correctamente.');
    }

    public function update(Request $request, Almacen $almacen)
    {
        $request->validate([
            'clave' => 'required|string|max:50|unique:almacenes,clave,' . $almacen->id,
            'nombre' => 'required|string|max:255',
            'tipo_almacen' => 'nullable|string|max:150',
            'ubicacion' => 'nullable|string|max:255',
            'direccion' => 'nullable|string|max:255',
            'pdf' => 'nullable|mimes:pdf|max:10240',
        ]);

        $data = $request->except(['pdf', '_method']);

        if ($request->hasFile('pdf')) {
            if ($almacen->pdf_path) {
                Storage::disk('public')->delete($almacen->pdf_path);
            }
            $data['pdf_path'] = $request->file('pdf')->store('almacenes/pdfs', 'public');
        }

        $almacen->update($data);

        return back()->with('success', 'Almacén actualizado correctamente.');
    }

    public function destroy(Almacen $almacen)
    {
        if ($almacen->pdf_path) {
            Storage::disk('public')->delete($almacen->pdf_path);
        }
        $almacen->delete();

        return back()->with('success', 'Almacén eliminado.');
    }
}