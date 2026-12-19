<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Capacitacion extends Model
{
    use SoftDeletes;

    protected $table = 'capacitaciones';

    protected $fillable = [
        'sucursal_id',
        'folio',
        'area_id',
        'nombre_curso',
        'temario_objetivos',
        'evaluacion',
        'instructor',
        'empresa_representa',
        'lugar',
        'fecha',
        'horario',
        'duracion',
        'participantes_texto',
        'documentos_obtenidos',
        'material_trabajo',
        'curso_pdf_path',
        'temario_pdf_path',
        'evaluacion_pdf_path',
        'estatus',
        'todos_usuarios',
    ];

    protected $casts = [
        'fecha'          => 'date',
        'todos_usuarios' => 'boolean',
    ];

    public function area()
    {
        return $this->belongsTo(Area::class);
    }

    public function usuarios()
    {
        return $this->belongsToMany(User::class, 'capacitacion_user');
    }

    public function departamento()
    {
        return $this->belongsTo(Departamento::class, 'departamento_id')
            ->withoutGlobalScopes();
    }
}