<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1e293b; }
        .header { background: #0277bd; color: #ffffff; padding: 14px 18px; border-radius: 6px; margin-bottom: 14px; }
        .header h1 { margin: 0; font-size: 15px; text-transform: uppercase; }
        .header p { margin: 4px 0 0; font-size: 10px; color: #e0f2fe; }
        .info-table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        .info-table td { border: 1px solid #bae6fd; padding: 6px 8px; }
        .label { background: #e0f2fe; font-weight: bold; color: #01579b; width: 22%; text-transform: uppercase; font-size: 9px; }
        .puntos-table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        .puntos-table th { background: #0277bd; color: #ffffff; padding: 7px 8px; text-align: left; font-size: 10px; text-transform: uppercase; }
        .puntos-table td { border: 1px solid #cbd5e1; padding: 8px; vertical-align: top; }
        .num-col { width: 12%; text-align: center; font-weight: bold; color: #0277bd; }
        .calif-col { width: 18%; text-align: center; color: #94a3b8; }
        .firmas { width: 100%; margin-top: 45px; border-collapse: collapse; }
        .firmas td { width: 50%; text-align: center; padding: 0 25px; }
        .linea-firma { border-top: 1px solid #334155; padding-top: 5px; font-weight: bold; font-size: 10px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Formato de Evaluación de Desempeño</h1>
        <p>{{ $empresa->razon_social ?? 'AV RENTALS' }} • Fecha de evaluación: {{ \Carbon\Carbon::parse($evaluacion->fecha_evaluacion)->format('d/m/Y') }}</p>
    </div>

    <table class="info-table">
        <tr>
            <td class="label">Empleado:</td>
            <td><strong>{{ $evaluacion->empleado?->nombre_completo ?? '-' }}</strong></td>
            <td class="label">Área:</td>
            <td>{{ is_object($evaluacion->empleado?->area) ? $evaluacion->empleado->area->nombre : ($evaluacion->empleado?->area ?? '-') }}</td>
        </tr>
        <tr>
            <td class="label">Puesto:</td>
            <td>{{ $evaluacion->empleado?->puesto?->nombre ?? '-' }}</td>
            <td class="label">Evaluador:</td>
            <td><strong>{{ $evaluacion->evaluador }}</strong></td>
        </tr>
    </table>

    <table class="puntos-table">
        <thead>
            <tr>
                <th class="num-col">Punto</th>
                <th>Descripción del Punto a Evaluar</th>
                <th class="calif-col">Calificación / Obs.</th>
            </tr>
        </thead>
        <tbody>
            @php
                $puntosActivos = collect($evaluacion->puntos ?? [])
                    ->map(fn($texto, $idx) => ['num' => $idx + 1, 'texto' => $texto])
                    ->filter(fn($item) => filled($item['texto']));
            @endphp

            @forelse($puntosActivos as $item)
                <tr>
                    <td class="num-col">#{{ $item['num'] }}</td>
                    <td>{{ $item['texto'] }}</td>
                    <td class="calif-col">________________</td>
                </tr>
            @empty
                <tr>
                    <td colspan="3" style="text-align: center; color: #64748b;">No se registraron puntos específicos.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <table class="firmas">
        <tr>
            <td>
                <div class="linea-firma">
                    {{ $evaluacion->empleado?->nombre_completo ?? 'Empleado Evaluado' }}<br>
                    <span style="font-weight: normal; font-size: 9px;">Firma del Empleado</span>
                </div>
            </td>
            <td>
                <div class="linea-firma">
                    {{ $evaluacion->evaluador }}<br>
                    <span style="font-weight: normal; font-size: 9px;">Firma del Evaluador</span>
                </div>
            </td>
        </tr>
    </table>
</body>
</html>