<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class PrestamoAbono extends Model
{
    use BelongsToSucursal;

    protected $table = 'prestamo_abonos';

    protected $fillable = [
        'sucursal_id',
        'prestamo_id',
        'banco_id',
        'user_id',
        'fecha',
        'monto',
        'metodo_pago',
        'notas',
    ];

    protected $casts = [
        'fecha' => 'date:Y-m-d',
        'monto' => 'decimal:2',
    ];

    public function prestamo()
    {
        return $this->belongsTo(Prestamo::class);
    }

    public function banco()
    {
        return $this->belongsTo(Banco::class);
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}