<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \App\Traits\BelongsToSucursal;

class Almacen extends Model
{
    use BelongsToSucursal;
    
    protected $table = 'almacenes';
    protected $guarded = ['id'];
}