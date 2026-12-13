<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \App\Traits\BelongsToSucursal;

class PerfilEmpleado extends Model
{
    use BelongsToSucursal;
    
    protected $table = 'perfiles_empleados';
    protected $guarded = ['id'];

    protected $casts = [
        'funciones' => 'array',
    ];

    public function puesto()
    {
        return $this->belongsTo(Puesto::class);
    }
}