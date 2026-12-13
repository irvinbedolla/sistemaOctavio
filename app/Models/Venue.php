<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use \App\Traits\BelongsToSucursal;

class Venue extends Model
{
    use SoftDeletes;
    use BelongsToSucursal;
    
    protected $fillable = [
        'clave',
        'nombre',
        'direccion',
        'tipo_salon',
        'imagen_path',
        'pdf_path',
        'activo',
    ];
}