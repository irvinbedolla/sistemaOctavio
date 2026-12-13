<?php

namespace App\Http\Middleware;

use App\Models\Empresa;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    
    public function share(Request $request): array
    {
        $user = $request->user();

        if ($user && $user->sucursal_id) {
            session(['sucursal_activa_id' => $user->sucursal_id]);
        }

        $empresaActivaId = session('empresa_activa_id');
        $empresaActiva = $empresaActivaId
            ? Empresa::find($empresaActivaId)
            : Empresa::first();

        if ($empresaActiva && !$empresaActivaId) {
            session(['empresa_activa_id' => $empresaActiva->id]);
            $empresaActivaId = $empresaActiva->id;
        }

        return [
            ...parent::share($request),
            'empresa_activa' => $empresaActiva,
            'empresas_disponibles' => $user
                ? Empresa::orderBy('nombre_comercial')->get(['id', 'nombre_comercial', 'razon_social', 'rfc', 'codigo_postal'])
                : [],
            'auth' => [
                'user' => $user ? $user->loadMissing('sucursal:id,nombre,codigo,empresa_id') : null,
                'sucursal_activa_id' => $user
                    ? ($user->sucursal_id ?? session('sucursal_activa_id'))
                    : null,
                'sucursales' => $user
                    ? \App\Models\Sucursal::query()
                        ->when($empresaActivaId, fn ($q) => $q->where('empresa_id', $empresaActivaId))
                        ->where('activo', true)
                        ->orderBy('nombre')
                        ->get(['id', 'nombre', 'codigo'])
                    : [],
            ],
        ];
    }
}
