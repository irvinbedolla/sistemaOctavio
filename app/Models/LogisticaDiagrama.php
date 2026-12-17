<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LogisticaDiagrama extends Model
{
    protected $table = 'logistica_diagramas';

    protected $fillable = [
        'sucursal_id',
        'area_id',
        'empresa',
        'titulo',
        'fecha_inicio',
        'fecha_fin',
        'hora_inicio',
        'hora_fin',
        'color',
        'creado_por',
        'scouting_id',
        'responsable',
        'notas'
    ];

    protected $casts = [
        'fecha_inicio' => 'date',
        'fecha_fin'    => 'date',
    ];
}