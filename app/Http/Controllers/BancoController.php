<?php
namespace App\Http\Controllers;
use App\Models\Banco;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BancoController extends Controller
{
    public function index() {
        return Inertia::render('Catalogos/Bancos', [
            'bancos' => Banco::orderBy('nombre')->get(),
        ]);
    }
    public function store(Request $request) {
        $data = $request->validate([
            'clave'       => 'required|string|max:30|unique:bancos,clave',
            'nombre'      => 'required|string|max:150',
            'cuenta'      => 'required|string|max:50',
            'fecha_corte' => 'nullable|date',
            'movimientos' => 'nullable|string|max:255',
            'saldo'       => 'nullable|numeric',
        ]);
        Banco::create($data);
        return redirect()->back();
    }
    public function update(Request $request, Banco $banco) {
        $data = $request->validate([
            'clave'       => 'required|string|max:30|unique:bancos,clave,' . $banco->id,
            'nombre'      => 'required|string|max:150',
            'cuenta'      => 'required|string|max:50',
            'fecha_corte' => 'nullable|date',
            'movimientos' => 'nullable|string|max:255',
            'saldo'       => 'nullable|numeric',
        ]);
        $banco->update($data);
        return redirect()->back();
    }
    public function destroy(Banco $banco) {
        $banco->delete();
        return redirect()->back();
    }
}