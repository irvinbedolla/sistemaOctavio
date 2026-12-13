<?php

namespace App\Traits;

use App\Models\Sucursal;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

trait BelongsToSucursal
{
    protected static function bootBelongsToSucursal(): void
    {
        static::creating(function ($model) {
            if (empty($model->sucursal_id)) {
                $model->sucursal_id = static::resolverSucursalActivaId()
                    ?? Sucursal::where('activo', true)->value('id');
            }
        });

        static::addGlobalScope('sucursal', function (Builder $builder) {
            $sucursalId = static::resolverSucursalActivaId();
            if ($sucursalId) {
                $builder->where($builder->getModel()->getTable() . '.sucursal_id', $sucursalId);
            }
        });
    }

    public static function resolverSucursalActivaId(): ?int
    {
        if (!Auth::check()) {
            return null;
        }

        $user = Auth::user();

        if ($user->sucursal_id) {
            return (int) $user->sucursal_id;
        }

        return session('sucursal_activa_id') ? (int) session('sucursal_activa_id') : null;
    }

    public function sucursal()
    {
        return $this->belongsTo(Sucursal::class);
    }
}