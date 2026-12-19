<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TransporteInventario extends Model
{
    use SoftDeletes;

    protected $table = 'transporte_inventarios';
    protected $guarded = ['id'];

    public function vehiculo() { return $this->belongsTo(TransporteVehiculo::class, 'vehiculo_id'); }
}