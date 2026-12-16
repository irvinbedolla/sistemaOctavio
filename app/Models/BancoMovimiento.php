<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class BancoMovimiento extends Model
{
    use BelongsToSucursal;

    protected $table = 'banco_movimientos';

    protected $fillable = [
        'sucursal_id',
        'banco_id',
        'compra_id',
        'user_id',
        'fecha',
        'tipo',
        'concepto',
        'referencia',
        'monto',
        'saldo_anterior',
        'saldo_nuevo',
    ];

    protected $casts = [
        'fecha'          => 'date:Y-m-d',
        'monto'          => 'decimal:2',
        'saldo_anterior' => 'decimal:2',
        'saldo_nuevo'    => 'decimal:2',
    ];

    public function banco()
    {
        return $this->belongsTo(Banco::class, 'banco_id');
    }

    public function compra()
    {
        return $this->belongsTo(Compra::class, 'compra_id');
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}