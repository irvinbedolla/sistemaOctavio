<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Mantenimiento extends Model
{
    protected $table = 'mantenimientos';

    protected $fillable = [
        'sucursal_id',
        'user_id',
        'empleado_id',
        'zona_trabajo_id',
        'actividad_id',
        'titulo',
        'realizo',
        'especificar',
        'diagnostico',
        'fecha_inicio',
        'hora_inicio',
        'fecha_fin',
        'hora_fin',
        'autorizo',
        'superviso',
        'estado',
        'revisado',
        'material',
        'nota',
        'validado',
    ];

    protected $casts = [
        'validado'     => 'boolean',
        'fecha_inicio' => 'date',
        'fecha_fin'    => 'date',
    ];

    public function zona()
    {
        return $this->belongsTo(ZonaTrabajo::class, 'zona_trabajo_id');
    }

    public function actividad()
    {
        return $this->belongsTo(ActividadMantenimiento::class, 'actividad_id');
    }

    public function solicitante()
    {
        return $this->belongsTo(User::class, 'empleado_id');
    }

    public function getEstadoColorAttribute(): string
    {
        return match ($this->estado) {
            'URGENTE'    => '#f3080d',
            'PENDIENTE'  => '#e16b14',
            'EN PROCESO' => '#1e30b4',
            'EJECUTADO'  => '#00cd03',
            'PROGRAMADO' => '#b40281',
            default      => '#000000',
        };
    }
}