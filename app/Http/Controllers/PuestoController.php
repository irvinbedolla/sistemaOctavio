<?php
namespace App\Http\Controllers;
use App\Models\Puesto;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Traits\BelongsToSucursal;
use Illuminate\Validation\Rule;

class PuestoController extends Controller
{
    public function index() {
        return Inertia::render('Catalogos/Puestos', [
            'puestos' => Puesto::orderBy('nombre')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $sucursalId = \App\Models\Puesto::resolverSucursalActivaId();

        $data = $request->validate([
            'nombre' => [
                'required',
                'string',
                'max:150',
                Rule::unique('puestos', 'nombre')->where('sucursal_id', $sucursalId),
            ],
        ]);

        Puesto::create($data);
        return redirect()->back();
    }

    public function update(Request $request, Puesto $puesto)
    {
        $data = $request->validate([
            'nombre' => [
                'required',
                'string',
                'max:150',
                Rule::unique('puestos', 'nombre')
                    ->where('sucursal_id', $puesto->sucursal_id)
                    ->ignore($puesto->id),
            ],
        ]);

        $puesto->update($data);
        return redirect()->back();
    }

    public function destroy(Puesto $puesto) {
        $puesto->delete();
        return redirect()->back();
    }
}