<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('compras', function (Blueprint $table) {
            // Condiciones comerciales e Incoterms
            $table->string('forma_pago', 100)->nullable()->after('origen');
            $table->integer('tiempo_entrega_dias')->nullable()->after('forma_pago');
            $table->string('incoterm', 20)->nullable()->after('tiempo_entrega_dias');
            $table->decimal('first_advance_pct', 5, 2)->default(100)->after('incoterm');
            $table->decimal('second_advance_pct', 5, 2)->default(0)->after('first_advance_pct');
            $table->string('condiciones_pago', 255)->nullable()->after('second_advance_pct');

            // Datos bancarios internacionales del proveedor
            $table->string('beneficiary', 255)->nullable()->after('condiciones_pago');
            $table->string('bank_name', 255)->nullable()->after('beneficiary');
            $table->string('account_no', 120)->nullable()->after('bank_name');
            $table->string('swift_code', 60)->nullable()->after('account_no');

            // Flete aéreo y montos de anticipos (USD)
            $table->string('moneda', 10)->default('MXN')->after('swift_code');
            $table->decimal('air_freight', 12, 2)->default(0)->after('descuento_general');
            $table->decimal('first_advance_monto', 12, 2)->default(0)->after('air_freight');
            $table->decimal('second_advance_monto', 12, 2)->default(0)->after('first_advance_monto');
        });
    }

    public function down(): void
    {
        Schema::table('compras', function (Blueprint $table) {
            $table->dropColumn([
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
                'air_freight',
                'first_advance_monto',
                'second_advance_monto',
            ]);
        });
    }
};