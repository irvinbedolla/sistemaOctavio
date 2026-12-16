<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class Compra extends Model
{
    use BelongsToSucursal;

    protected $table = 'compras';

    protected $fillable = [
        'sucursal_id',
        'user_id',
        'tipo',
        'folio',
        'factura',
        'fecha',
        'fecha_vencimiento',
        'fecha_pago',
        'comprador_id',
        'comprador_telefono',
        'proveedor_id',
        'contacto_nombre',
        'contacto_email',
        'contacto_celular',
        'origen',
        'forma_pago',
        'tiempo_entrega_dias',
        'incoterm',
        'first_advance_pct',
        'second_advance_pct',
        'condiciones_pago',
        'beneficiary',
        'bank_name',
        'account_no',
        'swift_code',
        'moneda',
        'subtotal_1',
        'descuento_general',
        'air_freight',
        'first_advance_monto',
        'second_advance_monto',
        'importe',
        'iva',
        'total',
        'notas',
        'estatus',
        'estatus_pago',
        'banco_id',
        'inventario_aplicado',
    ];

    protected $casts = [
        'fecha'                => 'date:Y-m-d',
        'fecha_vencimiento'    => 'date:Y-m-d',
        'fecha_pago'           => 'date:Y-m-d',
        'tiempo_entrega_dias'  => 'integer',
        'first_advance_pct'    => 'decimal:2',
        'second_advance_pct'   => 'decimal:2',
        'subtotal_1'           => 'decimal:2',
        'descuento_general'    => 'decimal:2',
        'air_freight'          => 'decimal:2',
        'first_advance_monto'  => 'decimal:2',
        'second_advance_monto' => 'decimal:2',
        'importe'              => 'decimal:2',
        'iva'                  => 'decimal:2',
        'total'                => 'decimal:2',
        'inventario_aplicado'  => 'boolean',
    ];

    public function comprador()
    {
        return $this->belongsTo(Empleado::class, 'comprador_id');
    }

    public function proveedor()
    {
        return $this->belongsTo(Proveedor::class, 'proveedor_id');
    }

    public function banco()
    {
        return $this->belongsTo(Banco::class, 'banco_id');
    }

    public function detalles()
    {
        return $this->hasMany(CompraDetalle::class, 'compra_id');
    }

    public function historiales()
    {
        return $this->hasMany(CompraHistorial::class, 'compra_id')->orderByDesc('created_at')->orderByDesc('id');
    }
}