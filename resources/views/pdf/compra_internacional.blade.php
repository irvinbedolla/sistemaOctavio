<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Purchase Order {{ $compra->folio }}</title>
    <style>
        @page { margin: 22px 26px; }
        body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 9px; color: #1f2937; margin: 0; }
        .header { width: 100%; border-bottom: 2px solid #0277bd; padding-bottom: 8px; margin-bottom: 12px; }
        .header table { width: 100%; border-collapse: collapse; }
        .titulo { font-size: 16px; font-weight: bold; color: #0277bd; text-transform: uppercase; }
        .folio-box { text-align: right; }
        .folio { font-size: 13px; font-weight: bold; color: #b91c1c; }
        .info-grid { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
        .info-grid td { border: 1px solid #d1d5db; padding: 6px 8px; vertical-align: top; width: 50%; background: #f9fafb; }
        .label { font-weight: bold; color: #0277bd; text-transform: uppercase; font-size: 8px; margin-bottom: 3px; }
        table.partidas { width: 100%; border-collapse: collapse; table-layout: fixed; }
        table.partidas th { background: #0277bd; color: #ffffff; padding: 6px 5px; font-size: 8px; text-transform: uppercase; }
        table.partidas td { border-bottom: 1px solid #e5e7eb; padding: 6px 5px; vertical-align: top; word-wrap: break-word; }
        .num { text-align: right; white-space: nowrap; }
        .center { text-align: center; }
        .bottom-grid { width: 100%; margin-top: 12px; border-collapse: collapse; }
        .bottom-grid td { vertical-align: top; }
        .box-terms { border: 1px solid #d1d5db; background: #f9fafb; padding: 6px 8px; margin-bottom: 8px; }
        table.totales { width: 245px; border-collapse: collapse; margin-left: auto; }
        table.totales td { padding: 4px 6px; border-bottom: 1px solid #e5e7eb; }
        .total-final { font-size: 11px; font-weight: bold; background: #e0f2fe; color: #0369a1; border-top: 2px solid #0277bd; }
    </style>
</head>
<body>
    <div class="header">
        <table>
            <tr>
                <td>
                    <div class="titulo">International Purchase Order</div>
                    <div><strong>{{ $empresa->nombre_comercial ?? 'AV Rentals' }}</strong> — Branch: {{ $sucursal->nombre ?? 'Matriz' }}</div>
                </td>
                <td class="folio-box">
                    <div class="folio">ORDER: {{ $compra->folio }}</div>
                    <div><strong>DATE:</strong> {{ $compra->fecha->format('Y-m-d') }}</div>
                    <div><strong>CURRENCY:</strong> USD ($)</div>
                </td>
            </tr>
        </table>
    </div>

    <table class="info-grid">
        <tr>
            <td>
                <div class="label">Provider Information</div>
                <div><strong>{{ $compra->proveedor?->nombre_comercial ?: ($compra->proveedor?->razon_social ?? 'N/A') }}</strong></div>
                <div><strong>Contact:</strong> {{ $compra->contacto_nombre ?: '-' }}</div>
                <div><strong>E-mail:</strong> {{ $compra->contacto_email ?: '-' }} | <strong>Mobile:</strong> {{ $compra->contacto_celular ?: '-' }}</div>
                <div><strong>Origin Country:</strong> {{ $compra->origen ?: '-' }}</div>
            </td>
            <td>
                <div class="label">Buyer & Commercial Terms</div>
                <div><strong>Buyer:</strong> {{ $compra->comprador?->nombre ?? 'N/A' }} ({{ $compra->comprador_telefono ?: '-' }})</div>
                <div><strong>Way to Pay:</strong> {{ $compra->forma_pago ?: '-' }}</div>
                <div><strong>Delivery Time:</strong> {{ $compra->tiempo_entrega_dias ? $compra->tiempo_entrega_dias . ' DAYS' : '-' }} | <strong>Incoterm:</strong> {{ $compra->incoterm ?: '-' }}</div>
                <div><strong>Payment Terms:</strong> {{ $compra->condiciones_pago ?: '-' }}</div>
            </td>
        </tr>
    </table>

    <table class="partidas">
        <thead>
            <tr>
                <th class="center" style="width: 10%;">Quantity</th>
                <th style="width: 48%; text-align: left;">Equipment</th>
                <th class="num" style="width: 14%;">Unit Price</th>
                <th class="num" style="width: 12%;">Discount</th>
                <th class="num" style="width: 16%;">Total Price</th>
            </tr>
        </thead>
        <tbody>
            @foreach($compra->detalles as $det)
                <tr>
                    <td class="center">{{ number_format($det->cantidad, 2) }}</td>
                    <td>{{ $det->descripcion }}</td>
                    <td class="num">${{ number_format($det->precio_unitario, 2) }}</td>
                    <td class="num">{{ number_format($det->descuento_porcentaje, 2) }}%</td>
                    <td class="num"><strong>${{ number_format($det->total_linea, 2) }}</strong></td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="bottom-grid">
        <tr>
            <td style="width: 56%; padding-right: 14px;">
                <div class="box-terms">
                    <div class="label">International Wire / Bank Details</div>
                    <div><strong>Beneficiary:</strong> {{ $compra->beneficiary ?: '-' }}</div>
                    <div><strong>Bank Name:</strong> {{ $compra->bank_name ?: '-' }}</div>
                    <div><strong>Account No.:</strong> {{ $compra->account_no ?: '-' }}</div>
                    <div><strong>SWIFT Code:</strong> {{ $compra->swift_code ?: '-' }}</div>
                </div>
                @if($compra->notas)
                    <div class="box-terms">
                        <div class="label">Notes / Observations</div>
                        <div>{{ $compra->notas }}</div>
                    </div>
                @endif
            </td>
            <td style="width: 44%;">
                <table class="totales">
                    <tr>
                        <td><strong>IMPORTE (SUB-TOTAL):</strong></td>
                        <td class="num">${{ number_format($compra->subtotal_1, 2) }}</td>
                    </tr>
                    <tr>
                        <td><strong>DESCUENTO:</strong></td>
                        <td class="num">-${{ number_format($compra->descuento_general, 2) }}</td>
                    </tr>
                    <tr>
                        <td><strong>AIR FREIGHT:</strong></td>
                        <td class="num">${{ number_format($compra->air_freight, 2) }}</td>
                    </tr>
                    <tr>
                        <td><strong>FIRST ADVANCE ({{ number_format($compra->first_advance_pct, 0) }}%):</strong></td>
                        <td class="num">${{ number_format($compra->first_advance_monto, 2) }}</td>
                    </tr>
                    <tr>
                        <td><strong>BALANCE ({{ number_format($compra->second_advance_pct, 0) }}%):</strong></td>
                        <td class="num">${{ number_format($compra->second_advance_monto, 2) }}</td>
                    </tr>
                    <tr class="total-final">
                        <td>TOTAL (USD):</td>
                        <td class="num">${{ number_format($compra->total, 2) }}</td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>