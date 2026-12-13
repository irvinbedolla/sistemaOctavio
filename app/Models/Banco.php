<?php

namespace App\Models;
use Illuminate\Database\Eloquent\SoftDeletes; 
use \App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class Banco extends Model
{
    use BelongsToSucursal;
    
    protected $fillable = ['clave', 'nombre', 'cuenta', 'fecha_corte', 'movimientos', 'saldo', 'activo'];
}
