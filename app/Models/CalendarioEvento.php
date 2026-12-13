<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use \App\Traits\BelongsToSucursal;

class CalendarioEvento extends Model
{
    use SoftDeletes;
    use BelongsToSucursal;
    
    protected $fillable = [
        'titulo',
        'mensaje',
        'fecha_inicio',
        'fecha_fin',
        'color',
        'creado_por',
        'departamento_id',
        'destinatario_id',
    ];

    public function creador()
    {
        return $this->belongsTo(User::class, 'creado_por');
    }

    public function departamentos()
    {
        return $this->belongsToMany(Departamento::class, 'calendario_evento_departamento');
    }

    public function destinatario()
    {
        return $this->belongsTo(User::class, 'destinatario_id');
    }
}