<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \App\Traits\BelongsToSucursal;

class IncentivoEmpleado extends Model
{
    use BelongsToSucursal;
    
    protected $table = 'incentivos_empleados';
    protected $guarded = ['id'];

    public function empleado()
    {
        return $this->belongsTo(Empleado::class);
    }
}