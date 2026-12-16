<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Reporte Contable de Ingresos</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 10px; color: #1f2937; }
        .header { background: #0277bd; color: #fff; padding: 10px 14px; margin-bottom: 12px; }
        .header h2 { margin: 0; font-size: 15px; }
        .header p { margin: 3px 0 0; font-size: 10px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #0277bd; color: #fff; padding: 6px; text-align: left; font-size: 9px; }
        td { border-bottom: 1px solid #e5e7eb; padding: 5px 6px; }
        .right { text-align: right; }
        .center { text-align: center; }
        .totales td { background: #f3f4f6; font-weight: bold; border-top: 2px solid #0277bd; }
    </style>
</head>
<body>
    <div class="header">
        <h2>CONTABILIDAD — REPORTE DE INGRESOS</h2>
        <p>Periodo: {{ $filtros['desde'] }} al {{ $filtros['hasta'] }} | Generado: {{ now()->format('Y-m-d H:i') }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th>CONTRATO</th>
                <th class="center">FECHA CONTRATO</th>
                <th class="center">FACTURA</th>
                <th class="center">FECHA FACTURA</th>
                <th>CLIENTE</th>
                <th class="right">IMPORTE</th>
                <th class="right">I.V.A.</th>
                <th class="right">TOTAL</th>
                <th class="center">ESTATUS</th>
            </tr>
        </thead>
        <tbody>
            @foreach($registros as $r)
            <tr>
                <td>{{ $r['origen'] }}: {{ $r['contrato'] }}</td>
                <td class="center">{{ $r['fecha_contrato'] ?: '-' }}</td>
                <td class="center">{{ $r['factura'] ?: '-' }}</td>
                <td class="center">{{ $r['fecha_factura'] ?: '-' }}</td>
                <td>{{ $r['cliente'] }}</td>
                <td class="right">${{ number_format($r['importe'], 2) }}</td>
                <td class="right">${{ number_format($r['iva'], 2) }}</td>
                <td class="right">${{ number_format($r['total'], 2) }}</td>
                <td class="center">{{ strtoupper($r['estatus']) }}</td>
            </tr>
            @endforeach
        </tbody>
        <tfoot>
            <tr class="totales">
                <td colspan="5" class="right">TOTAL COBRADO (PAGADAS):</td>
                <td class="right">${{ number_format($totales['importe_pagado'], 2) }}</td>
                <td class="right">${{ number_format($totales['iva_pagado'], 2) }}</td>
                <td class="right">${{ number_format($totales['total_pagado'], 2) }}</td>
                <td></td>
            </tr>
        </tfoot>
    </table>
</body>
</html>