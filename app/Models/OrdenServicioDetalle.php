<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrdenServicioDetalle extends Model
{
    protected $table = 'orden_servicio_detalles';

    protected $fillable = [
        'orden_servicio_id',
        'articulo_id',
        'equipo_texto',
        'cantidad',
        'falla',
        'diagnostico',
        'refacciones',
        'mano_obra',
        'total',
    ];

    public function orden()
    {
        return $this->belongsTo(OrdenServicio::class, 'orden_servicio_id');
    }

    public function articulo()
    {
        return $this->belongsTo(Articulo::class);
    }
}