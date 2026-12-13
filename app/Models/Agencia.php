<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \App\Traits\BelongsToSucursal;

class Agencia extends Model
{
    use BelongsToSucursal;
    
    protected $table = 'agencias';
    protected $guarded = ['id'];
}