<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Orden de Compra {{ $compra->folio }}</title>
    <style>
        @page { margin: 24px 28px; }
        body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 9.5px; color: #1f2937; margin: 0; }
        .header { width: 100%; border-bottom: 2px solid #0277bd; padding-bottom: 10px; margin-bottom: 14px; }
        .header table { width: 100%; border-collapse: collapse; }
        .titulo { font-size: 16px; font-weight: bold; color: #0277bd; text-transform: uppercase; }
        .folio-box { text-align: right; }
        .folio { font-size: 13px; font-weight: bold; color: #b91c1c; }
        .info-grid { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        .info-grid td { border: 1px solid #d1d5db; padding: 6px 8px; vertical-align: top; width: 50%; background: #f9fafb; }
        .label { font-weight: bold; color: #374151; text-transform: uppercase; font-size: 8px; }
        table.partidas { width: 100%; border-collapse: collapse; table-layout: fixed; }
        table.partidas th { background: #0277bd; color: #ffffff; padding: 6px 5px; font-size: 8.5px; text-transform: uppercase; }
        table.partidas td { border-bottom: 1px solid #e5e7eb; padding: 6px 5px; vertical-align: top; word-wrap: break-word; }
        .num { text-align: right; white-space: nowrap; }
        .center { text-align: center; }
        .totales-wrap { width: 100%; margin-top: 12px; }
        .totales-wrap td { vertical-align: top; }
        table.totales { width: 220px; border-collapse: collapse; margin-left: auto; }
        table.totales td { padding: 4px 6px; border-bottom: 1px solid #e5e7eb; }
        .total-final { font-size: 11px; font-weight: bold; background: #e0f2fe; color: #0369a1; border-top: 2px solid #0277bd; }
    </style>
</head>
<body>
    <div class="header">
        <table>
            <tr>
                <td>
                    <div class="titulo">Orden de Compra Nacional</div>
                    <div><strong>{{ $empresa->nombre_comercial ?? 'AV Rentals' }}</strong> — Sucursal: {{ $sucursal->nombre ?? 'Matriz' }}</div>
                </td>
                <td class="folio-box">
                    <div class="folio">FOLIO: {{ $compra->folio }}</div>
                    <div><strong>Fecha:</strong> {{ $compra->fecha->format('d/m/Y') }}</div>
                    <div><strong>Estatus:</strong> {{ strtoupper($compra->estatus) }}</div>
                </td>
            </tr>
        </table>
    </div>

    <table class="info-grid">
        <tr>
            <td>
                <div class="label">Proveedor</div>
                <div><strong>{{ $compra->proveedor?->nombre_comercial ?? 'N/A' }}</strong></div>
                <div><strong>Contacto:</strong> {{ $compra->contacto_nombre ?: '-' }}</div>
                <div><strong>E-mail:</strong> {{ $compra->contacto_email ?: '-' }} | <strong>Cel:</strong> {{ $compra->contacto_celular ?: '-' }}</div>
                <div><strong>Origen:</strong> {{ $compra->origen ?: '-' }}</div>
            </td>
            <td>
                <div class="label">Datos de Compra</div>
                <div><strong>Comprador:</strong> {{ $compra->comprador?->nombre ?? 'No asignado' }}</div>
                <div><strong>Teléfono Comprador:</strong> {{ $compra->comprador_telefono ?: '-' }}</div>
                <div><strong>Notas:</strong> {{ $compra->notas ?: 'Sin observaciones' }}</div>
            </td>
        </tr>
    </table>

    <table class="partidas">
        <thead>
            <tr>
                <th class="center" style="width: 10%;">Cantidad</th>
                <th style="width: 48%; text-align: left;">Equipo / Artículo</th>
                <th class="num" style="width: 14%;">P. Unitario</th>
                <th class="num" style="width: 12%;">Descuento</th>
                <th class="num" style="width: 16%;">Precio Total</th>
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

    <table class="totales-wrap">
        <tr>
            <td style="width: 60%; padding-right: 16px;">
                @if($compra->notas)
                    <div style="border: 1px solid #d1d5db; padding: 8px; background: #f9fafb; border-radius: 4px;">
                        <strong>Observaciones:</strong><br>{{ $compra->notas }}
                    </div>
                @endif
            </td>
            <td style="width: 40%;">
                <table class="totales">
                    <tr>
                        <td><strong>SUB-TOTAL:</strong></td>
                        <td class="num">${{ number_format($compra->subtotal_1, 2) }}</td>
                    </tr>
                    <tr>
                        <td><strong>DESCUENTO:</strong></td>
                        <td class="num">-${{ number_format($compra->descuento_general, 2) }}</td>
                    </tr>
                    <tr>
                        <td><strong>IMPORTE:</strong></td>
                        <td class="num">${{ number_format($compra->importe, 2) }}</td>
                    </tr>
                    <tr>
                        <td><strong>I.V.A. (16%):</strong></td>
                        <td class="num">${{ number_format($compra->iva, 2) }}</td>
                    </tr>
                    <tr class="total-final">
                        <td>TOTAL:</td>
                        <td class="num">${{ number_format($compra->total, 2) }}</td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>