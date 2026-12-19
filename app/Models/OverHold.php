<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class OverHold extends Model
{
    use SoftDeletes;

    protected $table = 'over_holds';

    protected $fillable = [
        'equipo',
        'tecnico_encargado_id',
        'fecha_actividad',
        'tecnicos_asignados',
        'observaciones',
        'estatus',
    ];

    public function tecnicoEncargado()
    {
        return $this->belongsTo(User::class, 'tecnico_encargado_id');
    }
}