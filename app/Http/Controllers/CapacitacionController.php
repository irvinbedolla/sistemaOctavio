<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Capacitacion;
use App\Models\User;
use App\Services\CalendarioSyncService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use App\Models\Departamento;


class CapacitacionController extends Controller
{
    public function index(Request $request)
    {
        $capacitaciones = Capacitacion::with(['departamento:id,nombre', 'usuarios:id,name'])
            ->latest('id')
            ->get();

        return Inertia::render('Capacitaciones/Index', [
            'capacitaciones' => $capacitaciones,
            'departamentos' => Departamento::withoutGlobalScopes()
                ->select('id', 'nombre')
                ->where('activo', 1)
                ->orderBy('nombre')
                ->get(),
            'usuarios'       => User::select('id', 'name')->orderBy('name')->get(),
            'esAdmin'        => true,
        ]);
    }

    public function store(Request $request)
    {
        $data = $this->validar($request);

        DB::transaction(function () use ($request, $data) {
            $ultimo = Capacitacion::withTrashed()->max('id') ?? 0;
            $data['folio'] = 'CAP-' . str_pad($ultimo + 1, 5, '0', STR_PAD_LEFT);
            $data['sucursal_id'] = session('sucursal_activa_id') ?? $request->user()?->sucursal_id;

            $data = $this->procesarArchivos($request, $data);

            $userIds = $this->resolverUsuarios($data);
            unset($data['user_ids'], $data['curso_pdf'], $data['temario_pdf'], $data['evaluacion_pdf']);

            $capacitacion = Capacitacion::create($data);
            $capacitacion->usuarios()->sync($userIds);

            CalendarioSyncService::sincronizarCapacitacion($capacitacion->fresh(['departamento', 'usuarios']));
        });

        return back()->with('success', 'Capacitación creada y agendada en el calendario.');
    }

    public function update(Request $request, Capacitacion $capacitacion)
    {
        $data = $this->validar($request);

        DB::transaction(function () use ($request, $capacitacion, $data) {
            $data = $this->procesarArchivos($request, $data, $capacitacion);

            $userIds = $this->resolverUsuarios($data);
            unset($data['user_ids'], $data['curso_pdf'], $data['temario_pdf'], $data['evaluacion_pdf']);

            $capacitacion->update($data);
            $capacitacion->usuarios()->sync($userIds);

            CalendarioSyncService::sincronizarCapacitacion($capacitacion->fresh(['departamento', 'usuarios']));
        });

        return back()->with('success', 'Capacitación actualizada y sincronizada.');
    }

    public function destroy(Capacitacion $capacitacion)
    {
        DB::transaction(function () use ($capacitacion) {
            CalendarioSyncService::eliminarCapacitacion($capacitacion);

            foreach (['curso_pdf_path', 'temario_pdf_path', 'evaluacion_pdf_path'] as $col) {
                if ($capacitacion->$col) {
                    Storage::disk('public')->delete($capacitacion->$col);
                }
            }

            $capacitacion->delete();
        });

        return back()->with('success', 'Capacitación eliminada.');
    }

    private function validar(Request $request): array
    {
        return $request->validate([
            'departamento_id' => 'nullable|exists:departamentos,id',
            'nombre_curso'         => 'required|string|max:255',
            'temario_objetivos'    => 'nullable|string',
            'evaluacion'           => 'nullable|string',
            'instructor'           => 'nullable|string|max:255',
            'empresa_representa'   => 'nullable|string|max:255',
            'lugar'                => 'nullable|string|max:255',
            'fecha'                => 'required|date',
            'horario'              => 'nullable|date_format:H:i',
            'duracion'             => 'nullable|string|max:100',
            'participantes_texto'  => 'nullable|string|max:255',
            'documentos_obtenidos' => 'nullable|string',
            'material_trabajo'     => 'nullable|string',
            'estatus'              => 'required|string|max:30',
            'todos_usuarios'       => 'boolean',
            'user_ids'             => 'nullable|array',
            'user_ids.*'           => 'exists:users,id',
            'curso_pdf'            => 'nullable|file|mimes:pdf|max:10240',
            'temario_pdf'          => 'nullable|file|mimes:pdf|max:10240',
            'evaluacion_pdf'       => 'nullable|file|mimes:pdf|max:10240',
        ]);
    }

    private function resolverUsuarios(array $data): array
    {
        if (!empty($data['todos_usuarios'])) {
            return User::pluck('id')->all();
        }
        return array_values(array_unique($data['user_ids'] ?? []));
    }

    private function procesarArchivos(Request $request, array $data, ?Capacitacion $actual = null): array
    {
        $mapa = [
            'curso_pdf'      => 'curso_pdf_path',
            'temario_pdf'    => 'temario_pdf_path',
            'evaluacion_pdf' => 'evaluacion_pdf_path',
        ];

        foreach ($mapa as $input => $columna) {
            if ($request->hasFile($input)) {
                if ($actual && $actual->$columna) {
                    Storage::disk('public')->delete($actual->$columna);
                }
                $data[$columna] = $request->file($input)->store('capacitaciones', 'public');
            }
        }

        return $data;
    }
}