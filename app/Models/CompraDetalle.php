<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class CompraDetalle extends Model
{
    use BelongsToSucursal;

    protected $table = 'compra_detalles';

    protected $fillable = [
        'sucursal_id',
        'compra_id',
        'articulo_id',
        'descripcion',
        'cantidad',
        'precio_unitario',
        'descuento_porcentaje',
        'total_linea',
    ];

    protected $casts = [
        'cantidad'             => 'decimal:2',
        'precio_unitario'      => 'decimal:2',
        'descuento_porcentaje' => 'decimal:2',
        'total_linea'          => 'decimal:2',
    ];

    public function compra()
    {
        return $this->belongsTo(Compra::class, 'compra_id');
    }
}