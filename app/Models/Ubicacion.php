<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use \App\Traits\BelongsToSucursal;

class Ubicacion extends Model
{
    use BelongsToSucursal;
    protected $table = 'ubicaciones'; 
    protected $fillable = ['nombre', 'direccion', 'coordenadas', 'pdf_path', 'activo'];
}
