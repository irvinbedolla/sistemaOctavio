<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TecnicoEventoRevision extends Model
{
    protected $table = 'tecnico_evento_revisiones';

    protected $fillable = [
        'asignacion_id',
        'user_id',
        'estatus',
        'comentarios',
        'revisado_at',
    ];

    protected $casts = [
        'revisado_at' => 'datetime',
    ];

    public function asignacion()
    {
        return $this->belongsTo(TecnicoEventoAsignacion::class, 'asignacion_id');
    }

    public function revisor()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}