<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class Renta extends Model
{
    use BelongsToSucursal;

    protected $table = 'rentas';

    protected $fillable = [
        'sucursal_id',
        'user_id',
        'folio',
        'fecha',
        'cliente_id',
        'contacto_nombre',
        'contacto_email',
        'contacto_celular',
        'venue_id',
        'vendedor_id',
        'vendedor_email',
        'vigencia',
        'moneda',
        'forma_pago',
        'notas',
        'montaje_inicio',
        'montaje_fin',
        'ensayos_inicio',
        'ensayos_fin',
        'evento_inicio',
        'evento_fin',
        'desmontaje_inicio',
        'desmontaje_fin',
        'fecha_salida',
        'fecha_regreso',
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
    ];

    protected $casts = [
        'fecha'                 => 'date:Y-m-d',
        'montaje_inicio'        => 'datetime:Y-m-d\TH:i',
        'montaje_fin'           => 'datetime:Y-m-d\TH:i',
        'ensayos_inicio'        => 'datetime:Y-m-d\TH:i',
        'ensayos_fin'           => 'datetime:Y-m-d\TH:i',
        'evento_inicio'         => 'datetime:Y-m-d\TH:i',
        'evento_fin'            => 'datetime:Y-m-d\TH:i',
        'desmontaje_inicio'     => 'datetime:Y-m-d\TH:i',
        'desmontaje_fin'        => 'datetime:Y-m-d\TH:i',
        'fecha_salida'          => 'datetime',
        'fecha_regreso'         => 'datetime',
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

    public function venue()
    {
        return $this->belongsTo(Venue::class, 'venue_id');
    }

    public function vendedor()
    {
        return $this->belongsTo(Empleado::class, 'vendedor_id');
    }

    public function detalles()
    {
        return $this->hasMany(RentaDetalle::class, 'renta_id');
    }

    public function apartados()
    {
        return $this->hasMany(RentaApartado::class, 'renta_id');
    }
}