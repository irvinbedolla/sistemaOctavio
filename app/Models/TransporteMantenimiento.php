<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TransporteMantenimiento extends Model
{
    use SoftDeletes;

    protected $table = 'transporte_mantenimientos';
    protected $guarded = ['id'];

    protected $casts = [
        'fecha_inicio' => 'date',
        'fecha_fin'    => 'date',
        'costo'        => 'decimal:2',
    ];

    public function vehiculo() { return $this->belongsTo(TransporteVehiculo::class, 'vehiculo_id'); }
    public function responsable() { return $this->belongsTo(User::class, 'user_id'); }
}