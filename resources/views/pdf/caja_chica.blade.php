<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Corte de Caja Chica - {{ $periodoTexto }}</title>
    <style>
        @page { margin: 20px 24px; }
        body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 9px; color: #1f2937; margin: 0; }
        .header { width: 100%; border-bottom: 2px solid #0277bd; padding-bottom: 8px; margin-bottom: 12px; }
        .header h1 { margin: 0; font-size: 15px; color: #0277bd; text-transform: uppercase; }
        .meta { font-size: 9px; color: #4b5563; margin-top: 4px; }
        .kpis { width: 100%; border-collapse: collapse; margin-bottom: 14px; table-layout: fixed; }
        .kpis td { border: 1px solid #d1d5db; padding: 6px 10px; background: #f9fafb; width: 25%; }
        .kpi-label { font-size: 7.5px; text-transform: uppercase; color: #6b7280; font-weight: bold; }
        .kpi-val { font-size: 11px; font-weight: bold; margin-top: 2px; color: #111827; }
        table.datos { width: 100%; border-collapse: collapse; table-layout: fixed; }
        table.datos th { background: #0277bd; color: #ffffff; padding: 5px 4px; text-align: left; font-size: 8px; text-transform: uppercase; }
        table.datos td { border-bottom: 1px solid #e5e7eb; padding: 5px 4px; vertical-align: top; word-wrap: break-word; }
        .num { text-align: right; white-space: nowrap; }
        .totales td { font-weight: bold; background: #f3f4f6; border-top: 2px solid #9ca3af; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Reporte de Caja Chica — {{ $sucursal->nombre ?? 'Todas las Sucursales' }}</h1>
        <div class="meta">
            <strong>Empresa:</strong> {{ $empresa->nombre_comercial ?? 'AV Rentals' }} |
            <strong>Periodo:</strong> {{ $periodoTexto }} |
            <strong>Fecha de Corte:</strong> {{ $fechaCorte }}
        </div>
    </div>

    <table class="kpis">
        <tr>
            <td>
                <div class="kpi-label">Saldo Inicial</div>
                <div class="kpi-val">${{ number_format($resumen['saldo_inicial'], 2) }}</div>
            </td>
            <td>
                <div class="kpi-label">Incrementos Aprobados</div>
                <div class="kpi-val" style="color: #059669;">+${{ number_format($resumen['incrementos_aprobados'], 2) }}</div>
            </td>
            <td>
                <div class="kpi-label">Total Gastado</div>
                <div class="kpi-val" style="color: #dc2626;">-${{ number_format($resumen['total_gastos'], 2) }}</div>
            </td>
            <td>
                <div class="kpi-label">Saldo Disponible</div>
                <div class="kpi-val" style="color: #0277bd;">${{ number_format($resumen['saldo_disponible'], 2) }}</div>
            </td>
        </tr>
    </table>

    <table class="datos">
        <thead>
            <tr>
                <th style="width: 8%;">Fecha</th>
                <th style="width: 14%;">Proveedor</th>
                <th style="width: 8%;">Factura</th>
                <th style="width: 24%;">Material / Concepto</th>
                <th style="width: 14%;">Encargado</th>
                <th class="num" style="width: 6.5%;">Importe</th>
                <th class="num" style="width: 6%;">IVA</th>
                <th class="num" style="width: 5.5%;">IEPS</th>
                <th class="num" style="width: 7%;">Total</th>
                <th class="num" style="width: 7%;">Saldo</th>
            </tr>
        </thead>
        <tbody>
            @forelse($movimientos as $mov)
                <tr>
                    <td style="white-space: nowrap;">{{ $mov['fecha'] }}</td>
                    <td>{{ $mov['proveedor'] }}</td>
                    <td>{{ $mov['factura'] }}</td>
                    <td>{{ $mov['material'] }}</td>
                    <td>{{ $mov['encargado'] }}</td>
                    <td class="num">${{ number_format($mov['importe'], 2) }}</td>
                    <td class="num">${{ number_format($mov['iva'], 2) }}</td>
                    <td class="num">${{ number_format($mov['ieps'], 2) }}</td>
                    <td class="num"><strong>${{ number_format($mov['total'], 2) }}</strong></td>
                    <td class="num">${{ number_format($mov['saldo_acumulado'], 2) }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="10" style="text-align: center; padding: 14px; color: #6b7280;">
                        Sin movimientos registrados en este periodo.
                    </td>
                </tr>
            @endforelse
            <tr class="totales">
                <td colspan="5" class="num">TOTALES DEL PERIODO:</td>
                <td class="num">${{ number_format(collect($movimientos)->sum('importe'), 2) }}</td>
                <td class="num">${{ number_format(collect($movimientos)->sum('iva'), 2) }}</td>
                <td class="num">${{ number_format(collect($movimientos)->sum('ieps'), 2) }}</td>
                <td class="num">${{ number_format($resumen['total_gastos'], 2) }}</td>
                <td class="num">${{ number_format($resumen['saldo_disponible'], 2) }}</td>
            </tr>
        </tbody>
    </table>
</body>
</html>