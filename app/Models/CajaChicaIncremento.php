<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class CajaChicaIncremento extends Model
{
    use BelongsToSucursal;

    protected $table = 'caja_chica_incrementos';

    protected $fillable = [
        'sucursal_id',
        'user_id',
        'fecha',
        'periodo_mes',
        'periodo_anio',
        'tipo',
        'cantidad',
        'motivo',
        'estatus',
    ];

    protected $casts = [
        'fecha'    => 'date:Y-m-d',
        'cantidad' => 'decimal:2',
    ];

    public function usuario()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}