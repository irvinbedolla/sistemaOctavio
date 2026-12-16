<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Concentrado I.V.A. / I.S.R. {{ $anio }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 9.5px; color: #1f2937; }
        .header { background: #0277bd; color: #fff; padding: 10px 14px; margin-bottom: 12px; }
        .header h2 { margin: 0; font-size: 14px; }
        .header p { margin: 3px 0 0; font-size: 9.5px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #0277bd; color: #fff; padding: 6px 5px; text-align: right; font-size: 8.5px; }
        th.left { text-align: left; }
        td { border-bottom: 1px solid #e5e7eb; padding: 5px; text-align: right; }
        td.left { text-align: left; font-weight: bold; }
        .totales td { background: #f3f4f6; font-weight: bold; border-top: 2px solid #0277bd; }
    </style>
</head>
<body>
    <div class="header">
        <h2>CONTABILIDAD — CONCENTRADO ANUAL I.V.A. / I.S.R. ({{ $anio }})</h2>
        <p>Generado: {{ now()->format('Y-m-d H:i') }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th class="left">MES</th>
                <th>I.V.A. TRASLADADO (COBROS)</th>
                <th>I.V.A. ACREDITABLE (PAGOS)</th>
                <th>I.V.A. NETO X PAGAR</th>
                <th>ISR RETENIDO</th>
                <th>ISR POR SUELDOS</th>
                <th>IVA RETENIDO</th>
                <th>ISR CAUSADO</th>
            </tr>
        </thead>
        <tbody>
            @foreach($filas as $f)
            <tr>
                <td class="left">{{ $f['mes_nombre'] }}</td>
                <td>${{ number_format($f['iva_trasladado'], 2) }}</td>
                <td>${{ number_format($f['iva_acreditable'], 2) }}</td>
                <td>${{ number_format($f['iva_neto'], 2) }}</td>
                <td>${{ number_format($f['isr_retenido'], 2) }}</td>
                <td>${{ number_format($f['isr_sueldos'], 2) }}</td>
                <td>${{ number_format($f['iva_retenido'], 2) }}</td>
                <td>${{ number_format($f['isr_causado'], 2) }}</td>
            </tr>
            @endforeach
        </tbody>
        <tfoot>
            <tr class="totales">
                <td class="left">TOTAL ANUAL</td>
                <td>${{ number_format($totales['iva_trasladado'], 2) }}</td>
                <td>${{ number_format($totales['iva_acreditable'], 2) }}</td>
                <td>${{ number_format($totales['iva_neto'], 2) }}</td>
                <td>${{ number_format($totales['isr_retenido'], 2) }}</td>
                <td>${{ number_format($totales['isr_sueldos'], 2) }}</td>
                <td>${{ number_format($totales['iva_retenido'], 2) }}</td>
                <td>${{ number_format($totales['isr_causado'], 2) }}</td>
            </tr>
        </tfoot>
    </table>
</body>
</html>