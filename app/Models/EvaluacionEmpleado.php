<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \App\Traits\BelongsToSucursal;

class EvaluacionEmpleado extends Model
{
    use BelongsToSucursal;
    
    protected $table = 'evaluaciones_empleados';
    protected $guarded = ['id'];

    protected $casts = [
        'puntos' => 'array',
    ];

    public function empleado()
    {
        return $this->belongsTo(Empleado::class);
    }
}