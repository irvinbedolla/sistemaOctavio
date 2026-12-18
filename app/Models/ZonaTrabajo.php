<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ZonaTrabajo extends Model
{
    protected $table = 'zonas_trabajo';

    protected $fillable = [
        'sucursal_id',
        'tipo_zona',
        'nombre',
        'ubicacion',
    ];

    public function mantenimientos()
    {
        return $this->hasMany(Mantenimiento::class, 'zona_trabajo_id');
    }
}