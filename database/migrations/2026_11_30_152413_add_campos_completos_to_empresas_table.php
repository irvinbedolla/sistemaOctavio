<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('empresas', function (Blueprint $table) {
            // Datos Generales
            if (!Schema::hasColumn('empresas', 'logo_path')) $table->string('logo_path')->nullable();
            if (!Schema::hasColumn('empresas', 'tipo_cambio')) $table->decimal('tipo_cambio', 10, 4)->nullable();
            if (!Schema::hasColumn('empresas', 'regimen_fiscal')) $table->string('regimen_fiscal')->nullable();
            if (!Schema::hasColumn('empresas', 'razon_social')) $table->string('razon_social')->nullable();
            if (!Schema::hasColumn('empresas', 'nombre_comercial')) $table->string('nombre_comercial')->nullable();
            if (!Schema::hasColumn('empresas', 'rfc')) $table->string('rfc', 13)->nullable();

            // Domicilio Fiscal
            if (!Schema::hasColumn('empresas', 'calle')) $table->string('calle')->nullable();
            if (!Schema::hasColumn('empresas', 'no_exterior')) $table->string('no_exterior', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'no_interior')) $table->string('no_interior', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'colonia')) $table->string('colonia')->nullable();
            if (!Schema::hasColumn('empresas', 'codigo_postal')) $table->string('codigo_postal', 10)->nullable();
            if (!Schema::hasColumn('empresas', 'localidad')) $table->string('localidad')->nullable();
            if (!Schema::hasColumn('empresas', 'municipio')) $table->string('municipio')->nullable();
            if (!Schema::hasColumn('empresas', 'estado')) $table->string('estado')->nullable();
            if (!Schema::hasColumn('empresas', 'pais')) $table->string('pais')->default('México');
            if (!Schema::hasColumn('empresas', 'telefono_1')) $table->string('telefono_1', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'telefono_2')) $table->string('telefono_2', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'email')) $table->string('email')->nullable();
            if (!Schema::hasColumn('empresas', 'pagina_web')) $table->string('pagina_web')->nullable();

            // Domicilio de Operación
            if (!Schema::hasColumn('empresas', 'op_calle')) $table->string('op_calle')->nullable();
            if (!Schema::hasColumn('empresas', 'op_no_exterior')) $table->string('op_no_exterior', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'op_no_interior')) $table->string('op_no_interior', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'op_colonia')) $table->string('op_colonia')->nullable();
            if (!Schema::hasColumn('empresas', 'op_codigo_postal')) $table->string('op_codigo_postal', 10)->nullable();
            if (!Schema::hasColumn('empresas', 'op_localidad')) $table->string('op_localidad')->nullable();
            if (!Schema::hasColumn('empresas', 'op_municipio')) $table->string('op_municipio')->nullable();
            if (!Schema::hasColumn('empresas', 'op_estado')) $table->string('op_estado')->nullable();
            if (!Schema::hasColumn('empresas', 'op_pais')) $table->string('op_pais')->default('México');
            if (!Schema::hasColumn('empresas', 'op_telefono_1')) $table->string('op_telefono_1', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'op_telefono_2')) $table->string('op_telefono_2', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'op_email')) $table->string('op_email')->nullable();
            if (!Schema::hasColumn('empresas', 'op_pagina_web')) $table->string('op_pagina_web')->nullable();

            // Impuestos Federales
            if (!Schema::hasColumn('empresas', 'iva_porcentaje')) $table->decimal('iva_porcentaje', 6, 2)->default(16.00);
            if (!Schema::hasColumn('empresas', 'retencion_iva_porcentaje')) $table->decimal('retencion_iva_porcentaje', 6, 2)->nullable();
            if (!Schema::hasColumn('empresas', 'retencion_isr_porcentaje')) $table->decimal('retencion_isr_porcentaje', 6, 2)->nullable();
            if (!Schema::hasColumn('empresas', 'otras_retenciones_porcentaje')) $table->decimal('otras_retenciones_porcentaje', 6, 2)->nullable();

            // Acta Constitutiva
            if (!Schema::hasColumn('empresas', 'libro_numero')) $table->string('libro_numero', 50)->nullable();
            if (!Schema::hasColumn('empresas', 'acta_constitutiva_numero')) $table->string('acta_constitutiva_numero', 50)->nullable();
            if (!Schema::hasColumn('empresas', 'acta_fecha')) $table->date('acta_fecha')->nullable();
            if (!Schema::hasColumn('empresas', 'nombre_licenciado')) $table->string('nombre_licenciado')->nullable();
            if (!Schema::hasColumn('empresas', 'notaria_numero')) $table->string('notaria_numero', 50)->nullable();
            if (!Schema::hasColumn('empresas', 'folio_mercantil')) $table->string('folio_mercantil', 80)->nullable();
            if (!Schema::hasColumn('empresas', 'expedida_en')) $table->string('expedida_en')->nullable();
            if (!Schema::hasColumn('empresas', 'giro_mercantil')) $table->string('giro_mercantil')->nullable();

            // Representantes Legales y Accionistas
            if (!Schema::hasColumn('empresas', 'rep_legal_nombre')) $table->string('rep_legal_nombre')->nullable();
            if (!Schema::hasColumn('empresas', 'rep_legal_telefono')) $table->string('rep_legal_telefono', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'rep_legal_correo')) $table->string('rep_legal_correo')->nullable();

            if (!Schema::hasColumn('empresas', 'accionista_1_nombre')) $table->string('accionista_1_nombre')->nullable();
            if (!Schema::hasColumn('empresas', 'accionista_1_telefono')) $table->string('accionista_1_telefono', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'accionista_1_correo')) $table->string('accionista_1_correo')->nullable();

            if (!Schema::hasColumn('empresas', 'accionista_2_nombre')) $table->string('accionista_2_nombre')->nullable();
            if (!Schema::hasColumn('empresas', 'accionista_2_telefono')) $table->string('accionista_2_telefono', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'accionista_2_correo')) $table->string('accionista_2_correo')->nullable();

            if (!Schema::hasColumn('empresas', 'accionista_3_nombre')) $table->string('accionista_3_nombre')->nullable();
            if (!Schema::hasColumn('empresas', 'accionista_3_telefono')) $table->string('accionista_3_telefono', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'accionista_3_correo')) $table->string('accionista_3_correo')->nullable();

            if (!Schema::hasColumn('empresas', 'accionista_4_nombre')) $table->string('accionista_4_nombre')->nullable();
            if (!Schema::hasColumn('empresas', 'accionista_4_telefono')) $table->string('accionista_4_telefono', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'accionista_4_correo')) $table->string('accionista_4_correo')->nullable();

            // Representantes Legales Directivos
            if (!Schema::hasColumn('empresas', 'dir_general_nombre')) $table->string('dir_general_nombre')->nullable();
            if (!Schema::hasColumn('empresas', 'dir_general_telefono')) $table->string('dir_general_telefono', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'dir_general_correo')) $table->string('dir_general_correo')->nullable();

            if (!Schema::hasColumn('empresas', 'dir_admin_nombre')) $table->string('dir_admin_nombre')->nullable();
            if (!Schema::hasColumn('empresas', 'dir_admin_telefono')) $table->string('dir_admin_telefono', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'dir_admin_correo')) $table->string('dir_admin_correo')->nullable();

            if (!Schema::hasColumn('empresas', 'dir_ventas_nombre')) $table->string('dir_ventas_nombre')->nullable();
            if (!Schema::hasColumn('empresas', 'dir_ventas_telefono')) $table->string('dir_ventas_telefono', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'dir_ventas_correo')) $table->string('dir_ventas_correo')->nullable();

            if (!Schema::hasColumn('empresas', 'dir_operaciones_nombre')) $table->string('dir_operaciones_nombre')->nullable();
            if (!Schema::hasColumn('empresas', 'dir_operaciones_telefono')) $table->string('dir_operaciones_telefono', 30)->nullable();
            if (!Schema::hasColumn('empresas', 'dir_operaciones_correo')) $table->string('dir_operaciones_correo')->nullable();
        });
    }

    public function down(): void
    {
        //
    }
};