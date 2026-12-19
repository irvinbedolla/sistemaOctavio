<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TransporteAccesorio extends Model
{
    use SoftDeletes;

    protected $table = 'transporte_accesorios';
    protected $guarded = ['id'];

    public function vehiculo() { return $this->belongsTo(TransporteVehiculo::class, 'vehiculo_id'); }
}