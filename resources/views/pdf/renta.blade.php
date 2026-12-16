<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>{{ $renta->contrato_folio ?: $renta->folio }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 10px; color: #1f2937; }
        .header { width: 100%; border-bottom: 2px solid #0277bd; padding-bottom: 8px; margin-bottom: 12px; }
        .title { font-size: 16px; font-weight: bold; color: #0277bd; }
        .badge { display: inline-block; padding: 3px 8px; background: #0277bd; color: #fff; font-weight: bold; border-radius: 4px; font-size: 10px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        .box td { border: 1px solid #cbd5e1; padding: 4px 6px; }
        .lbl { background: #e0f2fe; font-weight: bold; width: 14%; color: #0c4a6e; }
        .items th { background: #0277bd; color: #fff; padding: 5px; border: 1px solid #0277bd; font-size: 9px; }
        .items td { border: 1px solid #cbd5e1; padding: 4px 6px; font-size: 9px; }
        .area-row { background: #dbeafe; font-weight: bold; color: #1e3a8a; }
        .right { text-align: right; }
        .center { text-align: center; }
        .totales td { padding: 4px 6px; border: 1px solid #cbd5e1; }
    </style>
</head>
<body>
    <table class="header">
        <tr>
            <td>
                <div class="title">
                    {{ $renta->estatus === 'cotizacion' ? 'COTIZACIÓN DE RENTA' : 'CONTRATO DE RENTA' }}
                </div>
                <div>Folio Cotización: <strong>{{ $renta->folio }}</strong>
                    @if($renta->contrato_folio)
                        &nbsp;|&nbsp; Contrato: <strong>{{ $renta->contrato_folio }}</strong>
                    @endif
                </div>
            </td>
            <td class="right">
                <span class="badge">{{ strtoupper($renta->estatus) }}</span><br>
                <small>Fecha: {{ $renta->fecha?->format('d/m/Y') }}</small>
            </td>
        </tr>
    </table>

    <table class="box">
        <tr>
            <td class="lbl">CLIENTE:</td>
            <td colspan="3"><strong>{{ $renta->cliente?->nombre }}</strong></td>
            <td class="lbl">RFC:</td>
            <td>{{ $renta->cliente?->rfc ?: '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">DIRECCIÓN:</td>
            <td colspan="5">{{ $direccion ?: '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">CONTACTO:</td>
            <td>{{ $renta->contacto_nombre ?: '-' }}</td>
            <td class="lbl">EMAIL:</td>
            <td>{{ $renta->contacto_email ?: '-' }}</td>
            <td class="lbl">CELULAR:</td>
            <td>{{ $renta->contacto_celular ?: '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">VENUE:</td>
            <td colspan="2">{{ $renta->venue?->nombre ?: '-' }}</td>
            <td class="lbl">VENDEDOR:</td>
            <td colspan="2">{{ $renta->vendedor?->nombre ?: '-' }} ({{ $renta->vendedor_email ?: '-' }})</td>
        </tr>
        <tr>
            <td class="lbl">VIGENCIA:</td>
            <td>{{ $renta->vigencia ?: '-' }}</td>
            <td class="lbl">MONEDA:</td>
            <td>{{ $renta->moneda }}</td>
            <td class="lbl">FORMA PAGO:</td>
            <td>{{ $renta->forma_pago ?: '-' }}</td>
        </tr>
    </table>

    <table class="box">
        <tr>
            <td class="lbl">MONTAJE:</td>
            <td>{{ $renta->montaje_inicio?->format('d/m/Y H:i') ?? '-' }} al {{ $renta->montaje_fin?->format('d/m/Y H:i') ?? '-' }}</td>
            <td class="lbl">ENSAYOS:</td>
            <td>{{ $renta->ensayos_inicio?->format('d/m/Y H:i') ?? '-' }} al {{ $renta->ensayos_fin?->format('d/m/Y H:i') ?? '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">EVENTO:</td>
            <td>{{ $renta->evento_inicio?->format('d/m/Y H:i') ?? '-' }} al {{ $renta->evento_fin?->format('d/m/Y H:i') ?? '-' }}</td>
            <td class="lbl">DESMONTAJE:</td>
            <td>{{ $renta->desmontaje_inicio?->format('d/m/Y H:i') ?? '-' }} al {{ $renta->desmontaje_fin?->format('d/m/Y H:i') ?? '-' }}</td>
        </tr>
    </table>

    <table class="items">
        <thead>
            <tr>
                <th style="width: 10%;">CANTIDAD</th>
                <th style="width: 50%;">EQUIPO</th>
                <th style="width: 14%;">PRECIO UNIT.</th>
                <th style="width: 10%;">N. DÍAS</th>
                <th style="width: 16%;">PRECIO TOTAL</th>
            </tr>
        </thead>
        <tbody>
            @foreach($grupos as $areaNombre => $items)
                <tr class="area-row">
                    <td colspan="5">ÁREA: {{ strtoupper($areaNombre) }}</td>
                </tr>
                @foreach($items as $item)
                    <tr>
                        <td class="center">{{ number_format($item->cantidad, 2) }}</td>
                        <td>{{ $item->descripcion }}</td>
                        <td class="right">$ {{ number_format($item->precio_unitario, 2) }}</td>
                        <td class="center">{{ $item->dias }}</td>
                        <td class="right">$ {{ number_format($item->subtotal, 2) }}</td>
                    </tr>
                @endforeach
            @endforeach
        </tbody>
    </table>

    <table class="totales" style="width: 40%; margin-left: auto;">
        <tr>
            <td class="lbl">SUB-TOTAL</td>
            <td class="right">$ {{ number_format($renta->subtotal, 2) }}</td>
        </tr>
        <tr>
            <td class="lbl">DESCUENTO</td>
            <td class="right">$ {{ number_format($renta->descuento, 2) }}</td>
        </tr>
        <tr>
            <td class="lbl">IMPORTE</td>
            <td class="right">$ {{ number_format($renta->importe, 2) }}</td>
        </tr>
        <tr>
            <td class="lbl">I.V.A. (16%)</td>
            <td class="right">$ {{ number_format($renta->iva, 2) }}</td>
        </tr>
        <tr>
            <td class="lbl">TOTAL ({{ $renta->moneda }})</td>
            <td class="right"><strong>$ {{ number_format($renta->total, 2) }}</strong></td>
        </tr>
    </table>

    @if($renta->notas)
        <p><strong>Notas:</strong> {{ $renta->notas }}</p>
    @endif
</body>
</html>