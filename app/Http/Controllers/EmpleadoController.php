<?php

namespace App\Http\Controllers;

use App\Models\Empleado;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class EmpleadoController extends Controller
{
    private array $camposArchivos = [
        'licencia'       => 'licencia_path',
        'comp_domicilio' => 'comp_domicilio_path',
        'comp_estudios'  => 'comp_estudios_path',
        'ine'            => 'ine_path',
        'pasaporte'      => 'pasaporte_path',
        'visa'           => 'visa_path',
    ];

    public function index()
    {
        return Inertia::render('Catalogos/Empleados', [
            'empleados' => Empleado::orderBy('nombre')->get(),
            'puestos'   => \App\Models\Puesto::orderBy('nombre')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $this->validarDatos($request);

        foreach ($this->camposArchivos as $input => $columna) {
            if ($request->hasFile($input)) {
                $data[$columna] = $request->file($input)->store("empleados/{$input}", 'public');
            }
        }

        // Filtrar nombres de hijos vacíos
        $data['hijos'] = array_values(array_filter($request->input('hijos', []), fn($h) => !empty(trim($h))));

        Empleado::create($data);

        return redirect()->back();
    }

    public function update(Request $request, Empleado $empleado)
    {
        $data = $this->validarDatos($request, $empleado->id);

        foreach ($this->camposArchivos as $input => $columna) {
            if ($request->hasFile($input)) {
                if ($empleado->$columna) {
                    Storage::disk('public')->delete($empleado->$columna);
                }
                $data[$columna] = $request->file($input)->store("empleados/{$input}", 'public');
            }
        }

        $data['hijos'] = array_values(array_filter($request->input('hijos', []), fn($h) => !empty(trim($h))));

        $empleado->update($data);

        return redirect()->back();
    }

    public function destroy(Empleado $empleado)
    {
        $empleado->delete(); // Borrado lógico
        return redirect()->back();
    }

    private function validarDatos(Request $request, ?int $id = null): array
    {
        return $request->validate([
            'fecha_ingreso'       => 'required|date',
            'nombre'              => 'required|string|max:255',
            'fecha_nacimiento'    => 'nullable|date',
            'direccion'           => 'nullable|string|max:255',
            'colonia'             => 'nullable|string|max:150',
            'municipio'           => 'nullable|string|max:150',
            'estado'              => 'nullable|string|max:100',
            'codigo_postal'       => 'nullable|string|max:10',
            'tipo_sangre'         => 'nullable|string|max:10',
            'enfermedad_cronica'  => 'nullable|string|max:255',
            'estado_civil'        => 'nullable|string|max:50',
            'puesto'              => 'required|string|max:150',
            'sueldo'              => 'nullable|numeric|min:0',
            'telefono_celular'    => 'nullable|string|max:20',
            'telefono_casa'       => 'nullable|string|max:20',
            'email'               => 'nullable|email|max:255',
            'rfc'                 => 'nullable|string|max:13|unique:empleados,rfc,' . $id,
            'no_imss'             => 'nullable|string|max:20',
            'curp'                => 'nullable|string|max:18|unique:empleados,curp,' . $id,
            'no_cartilla'         => 'nullable|string|max:30',
            'no_licencia'         => 'nullable|string|max:30',
            'licencia'            => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'comp_domicilio'      => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'comp_estudios'       => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'ine'                 => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'pasaporte'           => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'visa'                => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'contacto_emergencia' => 'nullable|string|max:255',
            'parentesco'          => 'nullable|string|max:60',
            'telefono_emergencia' => 'nullable|string|max:20',
            'domicilio_contacto'  => 'nullable|string|max:255',
            'nombre_conyuge'      => 'nullable|string|max:255',
            'hijos'               => 'nullable|array',
        ]);
    }
}