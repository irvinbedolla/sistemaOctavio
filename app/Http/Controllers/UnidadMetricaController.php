<?php
namespace App\Http\Controllers;
use App\Models\UnidadMetrica;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UnidadMetricaController extends Controller
{
    public function index() {
        return Inertia::render('Catalogos/UnidadesMetricas', [
            'unidades' => UnidadMetrica::orderBy('nombre')->get(),
        ]);
    }
    public function store(Request $request) {
        $data = $request->validate([
            'clave'       => 'required|string|max:20|unique:unidades_metricas,clave',
            'nombre'      => 'required|string|max:150',
            'abreviatura' => 'required|string|max:20',
        ]);
        UnidadMetrica::create($data);
        return redirect()->back();
    }
    public function update(Request $request, UnidadMetrica $unidades_metrica) {
        $data = $request->validate([
            'clave'       => 'required|string|max:20|unique:unidades_metricas,clave,' . $unidades_metrica->id,
            'nombre'      => 'required|string|max:150',
            'abreviatura' => 'required|string|max:20',
        ]);
        $unidades_metrica->update($data);
        return redirect()->back();
    }
    public function destroy(UnidadMetrica $unidades_metrica) {
        $unidades_metrica->delete();
        return redirect()->back();
    }
}