<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TransporteBitacora extends Model
{
    use SoftDeletes;

    protected $table = 'transporte_bitacoras';
    protected $guarded = ['id'];

    public function vehiculo() { return $this->belongsTo(TransporteVehiculo::class, 'vehiculo_id'); }
    public function chofer() { return $this->belongsTo(User::class, 'user_id'); }
}