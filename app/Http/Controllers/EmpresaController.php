<?php

namespace App\Http\Controllers;

use App\Models\Empresa;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class EmpresaController extends Controller
{
    public function index()
    {
        return Inertia::render('Catalogos/Empresas', [
            'empresas' => Empresa::orderBy('id', 'desc')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'razon_social' => 'required|string|max:255',
            'rfc' => 'required|string|max:13',
            'logo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
        ]);

        $data = $request->except(['logo', '_method']);
        if (empty($data['nombre_comercial'])) {
            $data['nombre_comercial'] = $data['razon_social'];
        }

        if ($request->hasFile('logo')) {
            $data['logo_path'] = $request->file('logo')->store('empresas/logos', 'public');
        }

        Empresa::create($data);

        return back()->with('success', 'Empresa registrada correctamente.');
    }

    public function update(Request $request, Empresa $empresa)
    {
        $request->validate([
            'razon_social' => 'required|string|max:255',
            'rfc' => 'required|string|max:13',
            'logo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
        ]);

        $data = $request->except(['logo', '_method']);
        if (empty($data['nombre_comercial'])) {
            $data['nombre_comercial'] = $data['razon_social'];
        }

        if ($request->hasFile('logo')) {
            if ($empresa->logo_path) {
                Storage::disk('public')->delete($empresa->logo_path);
            }
            $data['logo_path'] = $request->file('logo')->store('empresas/logos', 'public');
        }

        $empresa->update($data);

        return back()->with('success', 'Empresa actualizada correctamente.');
    }

    public function destroy(Empresa $empresa)
    {
        if ($empresa->logo_path) {
            Storage::disk('public')->delete($empresa->logo_path);
        }
        $empresa->delete();

        return back()->with('success', 'Empresa eliminada.');
    }

    public function seleccionar(Request $request)
    {
        $request->validate([
            'empresa_id' => 'required|exists:empresas,id',
        ]);

        session(['empresa_activa_id' => (int) $request->empresa_id]);

        return back();
    }
}