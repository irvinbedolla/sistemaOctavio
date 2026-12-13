<?php

namespace App\Http\Controllers;

use App\Models\Venue;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class VenueController extends Controller
{
    public function index()
    {
        return Inertia::render('Catalogos/Venues', [
            'venues' => Venue::orderBy('nombre')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'clave'      => 'required|string|max:50|unique:venues,clave',
            'nombre'     => 'required|string|max:255',
            'direccion'  => 'nullable|string|max:255',
            'tipo_salon' => 'required|string|max:100',
            'imagen'     => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
            'pdf'        => 'nullable|mimes:pdf|max:10240',
        ]);

        $data = $request->only('clave', 'nombre', 'direccion', 'tipo_salon');

        if ($request->hasFile('imagen')) {
            $data['imagen_path'] = $request->file('imagen')->store('venues/imagenes', 'public');
        }

        if ($request->hasFile('pdf')) {
            $data['pdf_path'] = $request->file('pdf')->store('venues/pdfs', 'public');
        }

        Venue::create($data);

        return redirect()->back();
    }

    public function update(Request $request, Venue $venue)
    {
        $request->validate([
            'clave'      => 'required|string|max:50|unique:venues,clave,' . $venue->id,
            'nombre'     => 'required|string|max:255',
            'direccion'  => 'nullable|string|max:255',
            'tipo_salon' => 'required|string|max:100',
            'imagen'     => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
            'pdf'        => 'nullable|mimes:pdf|max:10240',
        ]);

        $data = $request->only('clave', 'nombre', 'direccion', 'tipo_salon');

        if ($request->hasFile('imagen')) {
            if ($venue->imagen_path) {
                Storage::disk('public')->delete($venue->imagen_path);
            }
            $data['imagen_path'] = $request->file('imagen')->store('venues/imagenes', 'public');
        }

        if ($request->hasFile('pdf')) {
            if ($venue->pdf_path) {
                Storage::disk('public')->delete($venue->pdf_path);
            }
            $data['pdf_path'] = $request->file('pdf')->store('venues/pdfs', 'public');
        }

        $venue->update($data);

        return redirect()->back();
    }

    public function destroy(Venue $venue)
    {
        $venue->delete(); // Borrado lógico
        return redirect()->back();
    }
}