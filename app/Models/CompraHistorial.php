<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class CompraHistorial extends Model
{
    use BelongsToSucursal;

    protected $table = 'compra_historiales';

    protected $fillable = [
        'sucursal_id',
        'compra_id',
        'user_id',
        'accion',
        'estatus_anterior',
        'estatus_nuevo',
        'detalle',
    ];

    public function compra()
    {
        return $this->belongsTo(Compra::class, 'compra_id');
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}