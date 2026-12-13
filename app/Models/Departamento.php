<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \App\Traits\BelongsToSucursal;

class Departamento extends Model
{
    use BelongsToSucursal;
    
    protected $fillable = ['nombre', 'color', 'activo'];
    public function users() { return $this->hasMany(User::class); }
}
