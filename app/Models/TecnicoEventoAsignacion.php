<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TecnicoEventoAsignacion extends Model
{
    use SoftDeletes;

    protected $table = 'tecnico_evento_asignaciones';

    protected $fillable = [
        'sucursal_id',
        'contrato',
        'evento',
        'fecha_inicio',
        'fecha_fin',
        'hora_inicio',
        'hora_fin',
        'user_id',
        'tecnico_categoria_id',
        'actividad',
        'comision',
        'estatus_pago',
    ];
    
    protected $casts = [
        'fecha_inicio' => 'date',
        'fecha_fin'    => 'date',
        'comision'     => 'decimal:2',
    ];
    
    public function tecnico()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function categoria()
    {
        return $this->belongsTo(TecnicoCategoria::class, 'tecnico_categoria_id');
    }

    public function revisiones()
    {
        return $this->hasMany(TecnicoEventoRevision::class, 'asignacion_id');
    }

    /**
     * Regla automática de pago:
     * - Si al menos un revisor cancela -> Cancelado (no se paga)
     * - Si todos los revisores aprueban (y hay al menos 1) -> Aprobado (se paga)
     * - En cualquier otro caso -> Pendiente
     */
    public function recalcularEstatusPago(): void
    {
        $revisiones = $this->revisiones()->get();

        if ($revisiones->isEmpty()) {
            $estatus = 'Pendiente';
        } elseif ($revisiones->contains('estatus', 'Cancelado')) {
            $estatus = 'Cancelado';
        } elseif ($revisiones->every(fn ($r) => $r->estatus === 'Aprobado')) {
            $estatus = 'Aprobado';
        } else {
            $estatus = 'Pendiente';
        }

        $this->update(['estatus_pago' => $estatus]);
    }
}