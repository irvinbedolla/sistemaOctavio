<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TransporteBitacoraDestino extends Model
{
    use SoftDeletes;

    protected $table = 'transporte_bitacora_destinos';
    protected $guarded = ['id'];

    public function vehiculo() { return $this->belongsTo(TransporteVehiculo::class, 'vehiculo_id'); }
    public function responsable() { return $this->belongsTo(User::class, 'user_id'); }
}