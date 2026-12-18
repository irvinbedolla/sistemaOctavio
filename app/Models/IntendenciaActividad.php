<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class IntendenciaActividad extends Model
{
    protected $table = 'intendencia_actividades';

    protected $fillable = [
        'sucursal_id',
        'user_id',
        'responsable_id',
        'categoria',
        'lugar',
        'zona_trabajo_id',
        'actividad',
        'fecha',
        'dias_semana',
        'hora_inicio',
        'hora_fin',
        'herramientas',
        'observaciones',
        'prioridad',
        'completado',
        'activo',
    ];

    protected $casts = [
        'dias_semana' => 'array',
        'fecha'       => 'date',
        'completado'  => 'boolean',
        'activo'      => 'boolean',
    ];

    public function responsable()
    {
        return $this->belongsTo(User::class, 'responsable_id');
    }

    public function zona()
    {
        return $this->belongsTo(ZonaTrabajo::class, 'zona_trabajo_id');
    }
}