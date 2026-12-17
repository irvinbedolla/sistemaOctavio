<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Importacion extends Model
{
    protected $table = 'importaciones';

    protected $fillable = [
        'sucursal_id',
        'folio',
        'fecha',
        'compra_id',
        'pedimento',
        'fecha_pedimento',
        'fecha_llegada_estimada',
        'origen',
        'equipo_resumen',
        'compania_flete',
        'logistica_proveedor_id',
        'compania_logistica_nombre',
        'estatus',
        'documento_pedimento',
        'documento_guia',
        'observaciones',
    ];

    protected $casts = [
        'fecha'                  => 'date',
        'fecha_pedimento'        => 'date',
        'fecha_llegada_estimada' => 'date',
    ];

    public function compra()
    {
        return $this->belongsTo(Compra::class, 'compra_id');
    }

    public function companiaLogistica()
    {
        return $this->belongsTo(Proveedor::class, 'logistica_proveedor_id');
    }
}