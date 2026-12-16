<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RentaDetalle extends Model
{
    protected $table = 'renta_detalles';

    protected $fillable = [
        'renta_id',
        'articulo_id',
        'area_id',
        'area_nombre',
        'descripcion',
        'cantidad',
        'dias',
        'precio_unitario',
        'subtotal',
    ];

    protected $casts = [
        'cantidad'        => 'decimal:2',
        'dias'            => 'integer',
        'precio_unitario' => 'decimal:2',
        'subtotal'        => 'decimal:2',
    ];

    public function renta()
    {
        return $this->belongsTo(Renta::class, 'renta_id');
    }

    public function articulo()
    {
        return $this->belongsTo(Articulo::class, 'articulo_id');
    }

    public function area()
    {
        return $this->belongsTo(Area::class, 'area_id');
    }
}