<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1e293b; }
        .header { background: #0277bd; color: #ffffff; padding: 14px 18px; border-radius: 6px; margin-bottom: 16px; }
        .header h1 { margin: 0; font-size: 16px; text-transform: uppercase; }
        .header p { margin: 4px 0 0; font-size: 10px; color: #e0f2fe; }
        .section { border: 1px solid #bae6fd; border-radius: 6px; margin-bottom: 12px; overflow: hidden; }
        .section-title { background: #e0f2fe; color: #01579b; font-weight: bold; padding: 6px 10px; text-transform: uppercase; font-size: 10px; }
        .section-body { padding: 10px; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 4px 6px; vertical-align: top; }
        .label { font-weight: bold; color: #334155; width: 28%; }
        ul { margin: 0; padding-left: 18px; }
        li { margin-bottom: 3px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Perfil de Puesto / Vacante Freelance</h1>
        <p>{{ $empresa->razon_social ?? 'AV RENTALS' }} • Fecha de emisión: {{ now()->format('d/m/Y') }}</p>
    </div>

    <div class="section">
        <div class="section-title">Datos Generales de la Vacante</div>
        <div class="section-body">
            <table>
                <tr>
                    <td class="label">Puesto Solicitado:</td>
                    <td><strong>{{ $perfil->puesto?->nombre ?? '-' }}</strong></td>
                    <td class="label">Vacantes Disponibles:</td>
                    <td><strong>{{ $perfil->vacantes }}</strong></td>
                </tr>
                @if($perfil->agencia_1 || $perfil->agencia_2 || $perfil->agencia_3)
                <tr>
                    <td class="label">Agencias Asignadas:</td>
                    <td colspan="3">
                        {{ collect([$perfil->agencia_1, $perfil->agencia_2, $perfil->agencia_3])->filter()->implode(' | ') }}
                    </td>
                </tr>
                @endif
            </table>
        </div>
    </div>

    <div class="section">
        <div class="section-title">Funciones del Empleado / Freelance</div>
        <div class="section-body">
            @php
                $funcionesActivas = collect($perfil->funciones ?? [])->filter(fn($f) => filled($f));
            @endphp
            @if($funcionesActivas->count() > 0)
                <ul>
                    @foreach($funcionesActivas as $funcion)
                        <li>{{ $funcion }}</li>
                    @endforeach
                </ul>
            @else
                <p style="color: #64748b; margin: 0;">Sin funciones específicas registradas.</p>
            @endif
        </div>
    </div>

    <div class="section">
        <div class="section-title">Requisitos y Perfil Profesional</div>
        <div class="section-body">
            <table>
                <tr>
                    <td class="label">Escolaridad:</td>
                    <td>{{ $perfil->escolaridad ?: '-' }}</td>
                </tr>
                <tr>
                    <td class="label">Experiencia Laboral:</td>
                    <td>{{ $perfil->experiencia_laboral ?: '-' }}</td>
                </tr>
                <tr>
                    <td class="label">Habilidades:</td>
                    <td>{{ $perfil->habilidades ?: '-' }}</td>
                </tr>
                <tr>
                    <td class="label">Conocimientos Generales:</td>
                    <td>{{ $perfil->conocimientos_generales ?: '-' }}</td>
                </tr>
                <tr>
                    <td class="label">Conocimientos Específicos:</td>
                    <td>{{ $perfil->conocimientos_especificos ?: '-' }}</td>
                </tr>
            </table>
        </div>
    </div>
</body>
</html>