<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \App\Traits\BelongsToSucursal;

class Area extends Model
{
    use BelongsToSucursal;
    
    protected $fillable = ['nombre', 'descripcion', 'activo'];
    public function familias() { return $this->hasMany(Familia::class); }
}
