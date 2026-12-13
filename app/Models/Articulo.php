<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \App\Traits\BelongsToSucursal;

class Articulo extends Model
{
    use BelongsToSucursal;
    
    protected $table = 'articulos';
    protected $guarded = ['id'];

    protected $casts = [
        'especificaciones' => 'array',
    ];

    public function area()
    {
        return $this->belongsTo(Area::class);
    }

    public function familia()
    {
        return $this->belongsTo(Familia::class);
    }

    public function subfamilia()
    {
        return $this->belongsTo(Subfamilia::class);
    }

    public function unidadMetrica()
    {
        return $this->belongsTo(UnidadMetrica::class, 'unidad_metrica_id');
    }

    public function almacen()
    {
        return $this->belongsTo(Almacen::class);
    }

    public function ubicacion()
    {
        return $this->belongsTo(Ubicacion::class);
    }

    public function proveedor1()
    {
        return $this->belongsTo(Proveedor::class, 'proveedor_1_id');
    }

    public function proveedor2()
    {
        return $this->belongsTo(Proveedor::class, 'proveedor_2_id');
    }

    public function proveedor3()
    {
        return $this->belongsTo(Proveedor::class, 'proveedor_3_id');
    }
}