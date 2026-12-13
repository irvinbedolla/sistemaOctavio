<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\UnidadMetrica;
use App\Models\Puesto;

class CatalogosBaseSeeder extends Seeder
{
    public function run(): void
    {
        $unidades = [
            ['clave' => 'H87', 'nombre' => 'Pieza', 'abreviatura' => 'pza'],
            ['clave' => 'E48', 'nombre' => 'Unidad de Servicio', 'abreviatura' => 'serv'],
            ['clave' => 'KGM', 'nombre' => 'Kilogramo', 'abreviatura' => 'kg'],
            ['clave' => 'GRM', 'nombre' => 'Gramo', 'abreviatura' => 'g'],
            ['clave' => 'TNE', 'nombre' => 'Tonelada', 'abreviatura' => 'ton'],
            ['clave' => 'LTR', 'nombre' => 'Litro', 'abreviatura' => 'L'],
            ['clave' => 'MLT', 'nombre' => 'Mililitro', 'abreviatura' => 'ml'],
            ['clave' => 'MTR', 'nombre' => 'Metro Lineal', 'abreviatura' => 'm'],
            ['clave' => 'MTK', 'nombre' => 'Metro Cuadrado', 'abreviatura' => 'm²'],
            ['clave' => 'MTQ', 'nombre' => 'Metro Cúbico', 'abreviatura' => 'm³'],
            ['clave' => 'CMT', 'nombre' => 'Centímetro', 'abreviatura' => 'cm'],
            ['clave' => 'FOT', 'nombre' => 'Pie', 'abreviatura' => 'ft'],
            ['clave' => 'INH', 'nombre' => 'Pulgada', 'abreviatura' => 'in'],
            ['clave' => 'XBX', 'nombre' => 'Caja', 'abreviatura' => 'caja'],
            ['clave' => 'XPK', 'nombre' => 'Paquete / Kit', 'abreviatura' => 'paq'],
            ['clave' => 'XRO', 'nombre' => 'Rollo', 'abreviatura' => 'rollo'],
            ['clave' => 'HUR', 'nombre' => 'Hora', 'abreviatura' => 'hr'],
            ['clave' => 'DAY', 'nombre' => 'Día / Jornada', 'abreviatura' => 'día'],
        ];

        foreach ($unidades as $u) {
            UnidadMetrica::firstOrCreate(['clave' => $u['clave']], $u);
        }

        $puestos = [
            'Director General', 'Gerente Administrativo', 'Recursos Humanos',
            'Contador', 'Ejecutivo de Ventas / Rentas', 'Ingeniero de Audio',
            'Ingeniero de Video / LED', 'Ingeniero de Iluminación', 'Técnico General',
            'Almacenista', 'Chofer / Logística', 'Mantenimiento', 'Diseño Gráfico', 'Intendencia',
        ];

        foreach ($puestos as $p) {
            Puesto::firstOrCreate(['nombre' => $p]);
        }
    }
}