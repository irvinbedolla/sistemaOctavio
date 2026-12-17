<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Scouting extends Model
{
    protected $table = 'scoutings';

    protected $fillable = [
        'sucursal_id',
        'folio',
        'fecha',
        'hora',
        'cliente_id',
        'evento',
        'salon_id',
        'venue_nombre',
        'ubicacion_venue',
        'url_ubicacion',
        'contacto_venue',
        'plano_venue',
        'fecha_montaje',
        'hora_montaje',
        'fecha_montaje_fin',
        'hora_montaje_fin',
        'fecha_ensayo',
        'hora_ensayo',
        'fecha_ensayo_fin',
        'hora_ensayo_fin',
        'fecha_evento',
        'hora_evento',
        'fecha_evento_fin',
        'hora_evento_fin',
        'fecha_desmontaje',
        'hora_desmontaje',
        'fecha_desmontaje_fin',
        'hora_desmontaje_fin',
        'estatus',
        'observaciones_generales',
    ];

    protected $casts = [
        'fecha'                => 'date',
        'fecha_montaje'        => 'date',
        'fecha_montaje_fin'    => 'date',
        'fecha_ensayo'         => 'date',
        'fecha_ensayo_fin'     => 'date',
        'fecha_evento'         => 'date',
        'fecha_evento_fin'     => 'date',
        'fecha_desmontaje'     => 'date',
        'fecha_desmontaje_fin' => 'date',
    ];

    public function cliente()
    {
        return $this->belongsTo(Cliente::class, 'cliente_id');
    }

    public function salon()
    {
        return $this->belongsTo(Salon::class, 'salon_id');
    }

    public function asignaciones()
    {
        return $this->hasMany(ScoutingAsignacion::class, 'scouting_id');
    }
}