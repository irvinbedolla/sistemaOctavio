<?php

namespace App\Http\Controllers;

use App\Models\ZonaTrabajo;
use Illuminate\Http\Request;
use Inertia\Inertia;


class ZonaTrabajoController extends Controller
{
    private function sucursalActivaId(): ?int
    {
        return session('sucursal_activa_id') ?? auth()->user()?->sucursal_id;
    }

    public function index(Request $request)
    {
        $sucursalId = $this->sucursalActivaId();

        $zonas = ZonaTrabajo::when($sucursalId, fn ($q) => $q->where('sucursal_id', $sucursalId))
            ->when($request->buscar, function ($q, $buscar) {
                $q->where(function ($sub) use ($buscar) {
                    $sub->where('nombre', 'like', "%{$buscar}%")
                        ->orWhere('tipo_zona', 'like', "%{$buscar}%")
                        ->orWhere('ubicacion', 'like', "%{$buscar}%");
                });
            })
            ->orderBy('nombre')
            ->get();

        return Inertia::render('Mantenimiento/ZonasIndex', [
            'zonas' => $zonas,
        ]);
    }
    public function create()
    {
        return inertia::render('mantenimiento.zonas.create');
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'tipo_zona' => 'required|in:CASA,OFICINA,BODEGA',
            'nombre'    => 'required|string|max:255',
            'ubicacion' => 'nullable|string|max:255',
        ]);

        $data['sucursal_id'] = $this->sucursalActivaId();

        ZonaTrabajo::create($data);

        return redirect()->route('mantenimiento.zonas.index')
            ->with('success', 'Zona de trabajo registrada correctamente.');
    }

    public function edit(ZonaTrabajo $zona)
    {
        return inertia::render('mantenimiento.zonas.edit', compact('zona'));
    }

    public function update(Request $request, ZonaTrabajo $zona)
    {
        $data = $request->validate([
            'tipo_zona' => 'required|in:CASA,OFICINA,BODEGA',
            'nombre'    => 'required|string|max:255',
            'ubicacion' => 'nullable|string|max:255',
        ]);

        $zona->update($data);

        return redirect()->route('mantenimiento.zonas.index')
            ->with('success', 'Zona de trabajo actualizada.');
    }

    public function destroy(ZonaTrabajo $zona)
    {
        $zona->delete();

        return redirect()->route('mantenimiento.zonas.index')
            ->with('success', 'Zona de trabajo eliminada.');
    }
}