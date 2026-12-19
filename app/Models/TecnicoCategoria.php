<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TecnicoCategoria extends Model
{
    use SoftDeletes;

    protected $table = 'tecnico_categorias';

    protected $fillable = [
        'sucursal_id',
        'nombre',
        'comision',
        'activo',
    ];

    protected $casts = [
        'comision' => 'decimal:2',
        'activo'   => 'boolean',
    ];
}