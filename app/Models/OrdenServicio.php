<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class OrdenServicio extends Model
{
    use SoftDeletes;

    protected $table = 'ordenes_servicio';

    protected $fillable = [
        'sucursal_id',
        'folio',
        'cliente_id',
        'user_id',
        'evento',
        'fecha',
        'hora_inicio',
        'estatus',
        'total_refacciones',
        'total_mano_obra',
        'total',
    ];

    protected $casts = [
        'fecha' => 'date',
    ];

    public function cliente()
    {
        return $this->belongsTo(Cliente::class);
    }

    public function usuarioAsignado()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function detalles()
    {
        return $this->hasMany(OrdenServicioDetalle::class, 'orden_servicio_id');
    }

    public function recalcularTotales(): void
    {
        $refacciones = $this->detalles()->sum('refacciones');
        $manoObra = $this->detalles()->sum('mano_obra');

        $this->update([
            'total_refacciones' => $refacciones,
            'total_mano_obra' => $manoObra,
            'total' => $refacciones + $manoObra,
        ]);
    }
}