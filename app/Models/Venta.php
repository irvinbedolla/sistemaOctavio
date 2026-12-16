<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class Venta extends Model
{
    use BelongsToSucursal;

    protected $table = 'ventas';

    protected $fillable = [
        'sucursal_id',
        'user_id',
        'folio',
        'fecha',
        'cliente_id',
        'contacto_nombre',
        'contacto_email',
        'contacto_celular',
        'vendedor_id',
        'vendedor_email',
        'vendedor_celular',
        'moneda',
        'vigencia',
        'forma_pago',
        'tiempo_entrega',
        'tiempo_garantia',
        'fob',
        'notas',
        'subtotal',
        'descuento',
        'importe',
        'iva',
        'total',
        'estatus',
        'contrato_folio',
        'contrato_generado_at',
        'inventario_descontado',
        'facturada',
        'factura_folio',
        'fecha_factura',
        'fecha_pago',
        'estatus_cobro',
        'banco_cobro_id',
    ];

    protected $casts = [
        'fecha'                 => 'date:Y-m-d',
        'contrato_generado_at'  => 'datetime',
        'subtotal'              => 'decimal:2',
        'descuento'             => 'decimal:2',
        'importe'               => 'decimal:2',
        'iva'                   => 'decimal:2',
        'total'                 => 'decimal:2',
        'inventario_descontado' => 'boolean',
        'facturada'             => 'boolean',
    ];

    public function cliente()
    {
        return $this->belongsTo(Cliente::class, 'cliente_id');
    }

    public function vendedor()
    {
        return $this->belongsTo(Empleado::class, 'vendedor_id');
    }

    public function detalles()
    {
        return $this->hasMany(VentaDetalle::class, 'venta_id');
    }

    public function bancoCobro()
    {
        return $this->belongsTo(Banco::class, 'banco_cobro_id');
    }
}