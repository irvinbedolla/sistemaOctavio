<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ScoutingAsignacion extends Model
{
    protected $table = 'scouting_asignaciones';

    protected $fillable = [
        'scouting_id',
        'area_id',
        'area_nombre',
        'proveedor_id',
        'tecnico_user_id',
        'tecnico',
        'observacion_tecnica',
    ];

    public function tecnicoUsuario()
    {
        return $this->belongsTo(User::class, 'tecnico_user_id');
    }
    
    public function scouting()
    {
        return $this->belongsTo(Scouting::class, 'scouting_id');
    }

    public function proveedor()
    {
        return $this->belongsTo(Proveedor::class, 'proveedor_id');
    }
}