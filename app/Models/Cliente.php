<?php

namespace App\Models;

use App\Traits\BelongsToSucursal;
use Illuminate\Database\Eloquent\Model;

class Cliente extends Model
{
    use BelongsToSucursal;

    protected $table = 'clientes';

    protected $fillable = [
        'sucursal_id',
        'vendedor_id',
        'nombre',
        'nombre_comercial',
        'rfc',
        'precio',
        'linea_credito',
        'dias_credito',
        'calle',
        'no_exterior',
        'no_interior',
        'colonia',
        'cp',
        'municipio',
        'estado',
        'pais',
        'acta_constitutiva_path',
        'poder_notarial_path',
        'alta_hacienda_path',
        'domicilio_fiscal_path',
        'ine_path',
        'situacion_fiscal_path',
        'contacto_1_nombre',
        'contacto_1_telefono',
        'contacto_1_celular',
        'contacto_1_email',
        'contacto_2_nombre',
        'contacto_2_telefono',
        'contacto_2_celular',
        'contacto_2_email',
        'contacto_3_nombre',
        'contacto_3_telefono',
        'contacto_3_celular',
        'contacto_3_email',
        'facebook',
        'instagram',
        'twitter',
        'sitio_web',
        'activo',
    ];

    protected $casts = [
        'linea_credito' => 'decimal:2',
        'dias_credito'  => 'integer',
        'activo'        => 'boolean',
    ];

    public function vendedor()
    {
        return $this->belongsTo(Empleado::class, 'vendedor_id');
    }
}