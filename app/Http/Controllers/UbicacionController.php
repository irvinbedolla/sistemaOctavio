<?php
namespace App\Http\Controllers;
use App\Models\Ubicacion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class UbicacionController extends Controller
{
    public function index() {
        return Inertia::render('Catalogos/Ubicaciones', [
            'ubicaciones' => Ubicacion::orderBy('nombre')->get(),
        ]);
    }
    public function store(Request $request) {
        $data = $request->validate([
            'nombre'      => 'required|string|max:255',
            'direccion'   => 'nullable|string|max:255',
            'coordenadas' => 'nullable|string|max:255',
            'pdf'         => 'nullable|mimes:pdf|max:10240',
        ]);
        if ($request->hasFile('pdf')) {
            $data['pdf_path'] = $request->file('pdf')->store('ubicaciones/pdfs', 'public');
        }
        Ubicacion::create($data);
        return redirect()->back();
    }
    public function update(Request $request, Ubicacion $ubicacione) {
        $data = $request->validate([
            'nombre'      => 'required|string|max:255',
            'direccion'   => 'nullable|string|max:255',
            'coordenadas' => 'nullable|string|max:255',
            'pdf'         => 'nullable|mimes:pdf|max:10240',
        ]);
        if ($request->hasFile('pdf')) {
            if ($ubicacione->pdf_path) Storage::disk('public')->delete($ubicacione->pdf_path);
            $data['pdf_path'] = $request->file('pdf')->store('ubicaciones/pdfs', 'public');
        }
        $ubicacione->update($data);
        return redirect()->back();
    }
    public function destroy(Ubicacion $ubicacione) {
        $ubicacione->delete();
        return redirect()->back();
    }
}