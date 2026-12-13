<?php

namespace App\Http\Controllers;

use App\Models\CalendarioEvento;
use App\Models\Departamento;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CalendarioController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $esSuper = $user->hasRole('Super Usuario');
        $esJefe  = $user->hasRole('Jefe de Departamento');

        $query = CalendarioEvento::with(['creador', 'departamentos', 'destinatario']);

        if ($esSuper) {
            if ($request->filled('departamento_id')) {
                $query->whereHas('departamentos', function ($q) use ($request) {
                    $q->where('departamentos.id', $request->departamento_id);
                });
            }
            if ($request->filled('usuario_id')) {
                $query->where(function ($q) use ($request) {
                    $q->where('destinatario_id', $request->usuario_id)
                      ->orWhere('creado_por', $request->usuario_id);
                });
            }
        } elseif ($esJefe) {
            $query->where(function ($q) use ($user) {
                $q->whereHas('departamentos', fn($sub) => $sub->where('departamentos.id', $user->departamento_id))
                  ->orWhere('destinatario_id', $user->id)
                  ->orWhere('creado_por', $user->id);
            });
        } else {
            // Usuario Estándar: dirigido a su usuario o a su departamento
            $query->where(function ($q) use ($user) {
                $q->where('destinatario_id', $user->id)
                  ->orWhereHas('departamentos', fn($sub) => $sub->where('departamentos.id', $user->departamento_id));
            });
        }

        // Dentro de index(), en el map() de $eventos:
        $eventos = $query->orderBy('fecha_inicio', 'asc')->get()->map(function ($ev) use ($user, $esSuper) {
            return [
                'id'               => $ev->id,
                'titulo'           => $ev->titulo,
                'mensaje'          => $ev->mensaje,
                'fecha_inicio'     => $ev->fecha_inicio,
                'color'            => $ev->color ?: '#4a148c',
                'creado_por'       => $ev->creado_por,
                'creador'          => $ev->creador?->name,
                'departamentos_id' => $ev->departamentos->pluck('id')->toArray(),
                'departamentos'    => $ev->departamentos->pluck('nombre')->toArray(),
                'puede_eliminar'   => $esSuper || ((int) $ev->creado_por === (int) $user->id),
            ];
        });

        return Inertia::render('Dashboard', [
            'eventos'       => $eventos,
            'departamentos' => Departamento::orderBy('id', 'asc')->get(),
            'usuarios'      => User::select('id', 'name', 'departamento_id')->orderBy('name')->get(),
            'filtros'       => $request->only(['departamento_id', 'usuario_id']),
            'permisos_cal'  => [
                'puede_crear' => $esSuper || $esJefe,
                'es_super'    => $esSuper,
                'es_jefe'     => $esJefe,
                'mi_depto_id' => $user->departamento_id,
            ],
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        abort_if($user->hasRole('Usuario Estándar'), 403, 'No tienes permisos para crear eventos.');

        $data = $request->validate([
            'titulo'        => 'required|string|max:255',
            'color'         => 'required|string|max:20',
            'fecha_inicio'  => 'required|date',
            'mensaje'       => 'nullable|string',
            'departamentos' => 'required|array|min:1',
            'departamentos.*' => 'exists:departamentos,id',
        ]);

        $evento = CalendarioEvento::create([
            'titulo'       => $data['titulo'],
            'color'        => $data['color'],
            'fecha_inicio' => $data['fecha_inicio'],
            'fecha_fin'    => $data['fecha_inicio'],
            'mensaje'      => $data['mensaje'] ?? null,
            'creado_por'   => $user->id,
        ]);

        $evento->departamentos()->sync($data['departamentos']);

        return redirect()->back();
    }

    public function update(Request $request, CalendarioEvento $evento)
    {
        $user = $request->user();
        abort_if($user->hasRole('Usuario Estándar'), 403);

        $data = $request->validate([
            'titulo'        => 'required|string|max:255',
            'color'         => 'required|string|max:20',
            'fecha_inicio'  => 'required|date',
            'mensaje'       => 'nullable|string',
            'departamentos' => 'required|array|min:1',
            'departamentos.*' => 'exists:departamentos,id',
        ]);

        $evento->update([
            'titulo'       => $data['titulo'],
            'color'        => $data['color'],
            'fecha_inicio' => $data['fecha_inicio'],
            'fecha_fin'    => $data['fecha_inicio'],
            'mensaje'      => $data['mensaje'] ?? null,
        ]);

        $evento->departamentos()->sync($data['departamentos']);

        return redirect()->back();
    }

    public function destroy(Request $request, CalendarioEvento $evento)
    {
        $user = $request->user();
        $esSuper = $user->hasRole('Super Usuario');
        $esCreador = (int) $evento->creado_por === (int) $user->id;

        abort_unless($esSuper || $esCreador, 403, 'Solo el Super Usuario o el creador pueden eliminar este evento.');

        // Ejecuta borrado lógico (llena deleted_at sin borrar el registro físico)
        $evento->delete();

        return redirect()->back();
    }
}