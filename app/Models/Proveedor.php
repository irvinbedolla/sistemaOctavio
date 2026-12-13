<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \App\Traits\BelongsToSucursal;

class Proveedor extends Model
{
    use BelongsToSucursal;
    
    protected $table = 'proveedores';
    protected $guarded = ['id'];

    public function area()
    {
        return $this->belongsTo(Area::class);
    }

    public function comprador()
    {
        return $this->belongsTo(User::class, 'comprador_id');
    }
}