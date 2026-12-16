<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class Banco extends Model
{
    use BelongsToSucursal;

    protected $fillable = ['clave', 'nombre', 'cuenta', 'fecha_corte', 'movimientos', 'saldo', 'activo'];

    protected $casts = [
        'saldo'  => 'decimal:2',
        'activo' => 'boolean',
    ];

    public function historialMovimientos()
    {
        return $this->hasMany(BancoMovimiento::class, 'banco_id')->orderByDesc('fecha')->orderByDesc('id');
    }
}