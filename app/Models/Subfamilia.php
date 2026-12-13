<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \App\Traits\BelongsToSucursal;

class Subfamilia extends Model
{
    use BelongsToSucursal;
    
    protected $fillable = ['familia_id', 'clave', 'nombre', 'descripcion', 'activo'];
    public function familia() { return $this->belongsTo(Familia::class); }
}
