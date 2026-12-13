<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class CajaChicaMovimiento extends Model
{
    use BelongsToSucursal;

    protected $table = 'caja_chica_movimientos';

    protected $fillable = [
        'sucursal_id',
        'empleado_id',
        'user_id',
        'fecha',
        'periodo_mes',
        'periodo_anio',
        'proveedor',
        'factura',
        'material',
        'importe',
        'iva',
        'ieps',
        'total',
        'comprobante_path',
    ];

    protected $casts = [
        'fecha'   => 'date:Y-m-d',
        'importe' => 'decimal:2',
        'iva'     => 'decimal:2',
        'ieps'    => 'decimal:2',
        'total'   => 'decimal:2',
    ];

    public function empleado()
    {
        return $this->belongsTo(Empleado::class);
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}