<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TransporteVehiculo extends Model
{
    use SoftDeletes;

    protected $table = 'transporte_vehiculos';
    protected $guarded = ['id'];

    public function inventarios() { return $this->hasMany(TransporteInventario::class, 'vehiculo_id'); }
    public function accesorios() { return $this->hasMany(TransporteAccesorio::class, 'vehiculo_id'); }
    public function bitacoras() { return $this->hasMany(TransporteBitacora::class, 'vehiculo_id'); }
    public function mantenimientos() { return $this->hasMany(TransporteMantenimiento::class, 'vehiculo_id'); }
}