<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use \App\Traits\BelongsToSucursal;

class Puesto extends Model
{
    use BelongsToSucursal;
    
    protected $fillable = ['nombre', 'activo'];
}
