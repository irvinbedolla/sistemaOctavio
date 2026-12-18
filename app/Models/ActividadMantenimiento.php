<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActividadMantenimiento extends Model
{
    protected $table = 'actividades_mantenimiento';

    protected $fillable = [
        'sucursal_id',
        'nombre',
    ];

    public function mantenimientos()
    {
        return $this->hasMany(Mantenimiento::class, 'actividad_id');
    }
}