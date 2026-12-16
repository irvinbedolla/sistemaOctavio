<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Empleado;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ClienteController extends Controller
{
    private const CAMPOS_DOCUMENTOS = [
        'acta_constitutiva' => 'acta_constitutiva_path',
        'poder_notarial'    => 'poder_notarial_path',
        'alta_hacienda'     => 'alta_hacienda_path',
        'domicilio_fiscal'  => 'domicilio_fiscal_path',
        'ine'               => 'ine_path',
        'situacion_fiscal'  => 'situacion_fiscal_path',
    ];

    public function index()
    {
        return Inertia::render('Catalogos/Clientes', [
            'clientes'  => Cliente::with('vendedor:id,nombre')
                ->orderByDesc('id')
                ->get(),
            'empleados' => Empleado::orderBy('nombre')
                ->get(['id', 'nombre']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validarCliente($request);

        $data = $request->except(array_merge(array_keys(self::CAMPOS_DOCUMENTOS), ['_method']));
        $data['linea_credito'] = isset($validated['linea_credito']) && $validated['linea_credito'] !== '' ? $validated['linea_credito'] : 0;
        $data['dias_credito']  = isset($validated['dias_credito']) && $validated['dias_credito'] !== '' ? $validated['dias_credito'] : 0;
        $data['pais']          = $validated['pais'] ?: 'México';

        foreach (self::CAMPOS_DOCUMENTOS as $input => $columna) {
            if ($request->hasFile($input)) {
                $data[$columna] = $request->file($input)->store('catalogos/clientes/documentos', 'public');
            }
        }

        Cliente::create($data);

        return back()->with('success', 'Cliente registrado correctamente.');
    }

    public function update(Request $request, Cliente $cliente)
    {
        $validated = $this->validarCliente($request);

        $data = $request->except(array_merge(array_keys(self::CAMPOS_DOCUMENTOS), ['_method']));
        $data['linea_credito'] = isset($validated['linea_credito']) && $validated['linea_credito'] !== '' ? $validated['linea_credito'] : 0;
        $data['dias_credito']  = isset($validated['dias_credito']) && $validated['dias_credito'] !== '' ? $validated['dias_credito'] : 0;
        $data['pais']          = $validated['pais'] ?: 'México';

        foreach (self::CAMPOS_DOCUMENTOS as $input => $columna) {
            if ($request->hasFile($input)) {
                if (!empty($cliente->{$columna})) {
                    Storage::disk('public')->delete($cliente->{$columna});
                }
                $data[$columna] = $request->file($input)->store('catalogos/clientes/documentos', 'public');
            }
        }

        $cliente->update($data);

        return back()->with('success', 'Cliente actualizado correctamente.');
    }

    public function destroy(Cliente $cliente)
    {
        foreach (self::CAMPOS_DOCUMENTOS as $columna) {
            if (!empty($cliente->{$columna})) {
                Storage::disk('public')->delete($cliente->{$columna});
            }
        }

        $cliente->delete();

        return back()->with('success', 'Cliente eliminado correctamente.');
    }

    private function validarCliente(Request $request): array
    {
        return $request->validate([
            'vendedor_id'       => 'nullable|exists:empleados,id',
            'nombre'            => 'required|string|max:255',
            'nombre_comercial'  => 'nullable|string|max:255',
            'rfc'               => 'nullable|string|max:20',
            'precio'            => 'nullable|string|max:50',
            'linea_credito'     => 'nullable|numeric|min:0',
            'dias_credito'      => 'nullable|integer|min:0',

            'calle'             => 'nullable|string|max:255',
            'no_exterior'       => 'nullable|string|max:50',
            'no_interior'       => 'nullable|string|max:50',
            'colonia'           => 'nullable|string|max:150',
            'cp'                => 'nullable|string|max:15',
            'municipio'         => 'nullable|string|max:150',
            'estado'            => 'nullable|string|max:150',
            'pais'              => 'nullable|string|max:100',

            'acta_constitutiva' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
            'poder_notarial'    => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
            'alta_hacienda'     => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
            'domicilio_fiscal'  => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
            'ine'               => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
            'situacion_fiscal'  => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',

            'contacto_1_nombre'   => 'nullable|string|max:150',
            'contacto_1_telefono' => 'nullable|string|max:40',
            'contacto_1_celular'  => 'nullable|string|max:40',
            'contacto_1_email'    => 'nullable|email|max:150',

            'contacto_2_nombre'   => 'nullable|string|max:150',
            'contacto_2_telefono' => 'nullable|string|max:40',
            'contacto_2_celular'  => 'nullable|string|max:40',
            'contacto_2_email'    => 'nullable|email|max:150',

            'contacto_3_nombre'   => 'nullable|string|max:150',
            'contacto_3_telefono' => 'nullable|string|max:40',
            'contacto_3_celular'  => 'nullable|string|max:40',
            'contacto_3_email'    => 'nullable|email|max:150',

            'facebook'          => 'nullable|string|max:255',
            'instagram'         => 'nullable|string|max:255',
            'twitter'           => 'nullable|string|max:255',
            'sitio_web'         => 'nullable|string|max:255',
        ], [
            'nombre.required' => 'El nombre o razón social del cliente es obligatorio.',
        ]);
    }

    public function eliminarDocumento(Cliente $cliente, string $campo)
    {
        if (!array_key_exists($campo, self::CAMPOS_DOCUMENTOS)) {
            abort(404);
        }

        $columna = self::CAMPOS_DOCUMENTOS[$campo];

        if (!empty($cliente->{$columna})) {
            Storage::disk('public')->delete($cliente->{$columna});
            $cliente->update([$columna => null]);
        }

        return back()->with('success', 'Documento eliminado correctamente.');
    }
}