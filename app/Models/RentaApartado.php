<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class RentaApartado extends Model
{
    use BelongsToSucursal;

    protected $table = 'renta_apartados';

    protected $fillable = [
        'sucursal_id',
        'renta_id',
        'articulo_id',
        'cantidad',
        'fecha_inicio',
        'fecha_fin',
        'estatus',
    ];

    protected $casts = [
        'cantidad'     => 'decimal:2',
        'fecha_inicio' => 'datetime',
        'fecha_fin'    => 'datetime',
    ];

    public function renta()
    {
        return $this->belongsTo(Renta::class, 'renta_id');
    }

    public function articulo()
    {
        return $this->belongsTo(Articulo::class, 'articulo_id');
    }
}