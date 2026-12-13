<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class Prestamo extends Model
{
    use BelongsToSucursal;

    protected $table = 'prestamos';

    protected $fillable = [
        'sucursal_id',
        'empleado_id',
        'banco_id',
        'user_id',
        'fecha',
        'concepto',
        'importe_prestamo',
        'total_abonado',
        'saldo_pendiente',
        'estatus',
    ];

    protected $casts = [
        'fecha'            => 'date:Y-m-d',
        'importe_prestamo' => 'decimal:2',
        'total_abonado'    => 'decimal:2',
        'saldo_pendiente'  => 'decimal:2',
    ];

    public function empleado()
    {
        return $this->belongsTo(Empleado::class);
    }

    public function banco()
    {
        return $this->belongsTo(Banco::class);
    }

    public function abonos()
    {
        return $this->hasMany(PrestamoAbono::class)->orderByDesc('fecha')->orderByDesc('id');
    }

    public function recalcularSaldo(): void
    {
        $abonado = (float) $this->abonos()->sum('monto');
        $saldo   = max(0, round((float) $this->importe_prestamo - $abonado, 2));

        $this->update([
            'total_abonado'   => round($abonado, 2),
            'saldo_pendiente' => $saldo,
            'estatus'         => $saldo <= 0 ? 'pagado' : 'activo',
        ]);
    }
}