<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Reporte de I.V.A. Pagado</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 9.5px; color: #1f2937; }
        .header { background: #0277bd; color: #fff; padding: 10px 14px; margin-bottom: 12px; }
        .header h2 { margin: 0; font-size: 14px; }
        .header p { margin: 3px 0 0; font-size: 9.5px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #0277bd; color: #fff; padding: 6px 5px; text-align: left; font-size: 8.5px; }
        td { border-bottom: 1px solid #e5e7eb; padding: 5px; }
        .right { text-align: right; }
        .center { text-align: center; }
        .iva-col { background: #e0f2fe; font-weight: bold; color: #01579b; }
        .totales td { background: #f3f4f6; font-weight: bold; border-top: 2px solid #0277bd; }
    </style>
</head>
<body>
    <div class="header">
        <h2>CONTABILIDAD — REPORTE DE I.V.A. PAGADO / ACREDITABLE</h2>
        <p>Periodo: {{ $filtros['desde'] }} al {{ $filtros['hasta'] }} | Generado: {{ now()->format('Y-m-d H:i') }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th>ORDEN DE COMPRA</th>
                <th class="center">FACTURA</th>
                <th class="center">VENCIMIENTO</th>
                <th>PROVEEDOR</th>
                <th class="center">FECHA PAGO</th>
                <th class="right">SUBTOTAL</th>
                <th class="right">I.V.A.</th>
                <th class="right">IMPORTE</th>
                <th class="center">STATUS</th>
                <th class="right">SALDO</th>
            </tr>
        </thead>
        <tbody>
            @foreach($registros as $r)
            <tr>
                <td>{{ $r['tipo'] }}: {{ $r['folio'] }}</td>
                <td class="center">{{ $r['factura'] ?: '-' }}</td>
                <td class="center">{{ $r['fecha_vencimiento'] ?: '-' }}</td>
                <td>{{ $r['proveedor'] }}</td>
                <td class="center">{{ $r['fecha_pago'] ?: '-' }}</td>
                <td class="right">${{ number_format($r['subtotal'], 2) }}</td>
                <td class="right iva-col">${{ number_format($r['iva'], 2) }}</td>
                <td class="right">${{ number_format($r['importe'], 2) }}</td>
                <td class="center">{{ strtoupper($r['estatus']) }}</td>
                <td class="right">${{ number_format($r['saldo'], 2) }}</td>
            </tr>
            @endforeach
        </tbody>
        <tfoot>
            <tr class="totales">
                <td colspan="5" class="right">TOTAL PAGADO (ACREDITABLE):</td>
                <td class="right">${{ number_format($totales['subtotal_pagado'], 2) }}</td>
                <td class="right iva-col">${{ number_format($totales['iva_pagado'], 2) }}</td>
                <td class="right">${{ number_format($totales['importe_pagado'], 2) }}</td>
                <td></td>
                <td class="right">${{ number_format($totales['saldo_pendiente'], 2) }}</td>
            </tr>
        </tfoot>
    </table>
</body>
</html>