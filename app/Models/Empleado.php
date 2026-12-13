<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use \App\Traits\BelongsToSucursal;

class Empleado extends Model
{
    use SoftDeletes;
    use BelongsToSucursal;
    
    protected $fillable = [
        'fecha_ingreso', 'nombre', 'fecha_nacimiento', 'direccion', 'colonia',
        'municipio', 'estado', 'codigo_postal', 'tipo_sangre', 'enfermedad_cronica',
        'estado_civil', 'puesto', 'sueldo', 'telefono_celular', 'telefono_casa', 'email',
        'rfc', 'no_imss', 'curp', 'no_cartilla', 'no_licencia',
        'licencia_path', 'comp_domicilio_path', 'comp_estudios_path',
        'ine_path', 'pasaporte_path', 'visa_path',
        'contacto_emergencia', 'parentesco', 'telefono_emergencia',
        'domicilio_contacto', 'nombre_conyuge', 'hijos', 'activo',
    ];

    protected $casts = [
        'hijos' => 'array',
    ];

    public function getNombreCompletoAttribute()
    {
        return $this->nombre;
    }
}