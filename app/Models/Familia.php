<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \App\Traits\BelongsToSucursal;

class Familia extends Model
{
    use BelongsToSucursal;
    
    protected $fillable = ['area_id', 'clave', 'nombre', 'descripcion', 'activo'];
    public function area() { return $this->belongsTo(Area::class); }
    public function subfamilias() { return $this->hasMany(Subfamilia::class); }
}
