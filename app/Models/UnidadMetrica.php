<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use \App\Traits\BelongsToSucursal;

class UnidadMetrica extends Model
{
    use BelongsToSucursal;
    protected $table = 'unidades_metricas'; 
    protected $fillable = ['clave', 'nombre', 'abreviatura', 'activo'];
}
