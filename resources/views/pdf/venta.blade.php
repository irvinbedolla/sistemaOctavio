<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>{{ $venta->contrato_folio ?: $venta->folio }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 10px; color: #1f2937; }
        .header { width: 100%; border-bottom: 2px solid #0277bd; padding-bottom: 8px; margin-bottom: 12px; }
        .title { font-size: 16px; font-weight: bold; color: #0277bd; }
        .badge { display: inline-block; padding: 3px 8px; background: #0277bd; color: #fff; font-weight: bold; border-radius: 4px; font-size: 10px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        .box td { border: 1px solid #cbd5e1; padding: 4px 6px; }
        .lbl { background: #e0f2fe; font-weight: bold; width: 18%; color: #0c4a6e; }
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
                    {{ $venta->estatus === 'cotizacion' ? 'COTIZACIÓN DE VENTA' : 'CONTRATO / NOTA DE VENTA' }}
                </div>
                <div>Folio Cotización: <strong>{{ $venta->folio }}</strong>
                    @if($venta->contrato_folio)
                        &nbsp;|&nbsp; Venta / Contrato: <strong>{{ $venta->contrato_folio }}</strong>
                    @endif
                </div>
            </td>
            <td class="right">
                <span class="badge">{{ $venta->estatus === 'contrato' ? 'VENDIDA / CONTRATO' : strtoupper($venta->estatus) }}</span><br>
                <small>Fecha: {{ $venta->fecha?->format('d/m/Y') }}</small>
            </td>
        </tr>
    </table>

    <table class="box">
        <tr>
            <td class="lbl">CLIENTE:</td>
            <td colspan="3"><strong>{{ $venta->cliente?->nombre }}</strong></td>
            <td class="lbl">RFC:</td>
            <td>{{ $venta->cliente?->rfc ?: '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">DIRECCIÓN:</td>
            <td colspan="5">{{ $direccion ?: '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">CONTACTO:</td>
            <td>{{ $venta->contacto_nombre ?: '-' }}</td>
            <td class="lbl">EMAIL:</td>
            <td>{{ $venta->contacto_email ?: '-' }}</td>
            <td class="lbl">CELULAR:</td>
            <td>{{ $venta->contacto_celular ?: '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">VENDEDOR:</td>
            <td>{{ $venta->vendedor?->nombre ?: '-' }}</td>
            <td class="lbl">EMAIL VEND.:</td>
            <td>{{ $venta->vendedor_email ?: '-' }}</td>
            <td class="lbl">CEL. VEND.:</td>
            <td>{{ $venta->vendedor_celular ?: '-' }}</td>
        </tr>
    </table>

    <table class="items">
        <thead>
            <tr>
                <th style="width: 12%;">CANTIDAD</th>
                <th style="width: 56%;">EQUIPO / ARTÍCULO</th>
                <th style="width: 16%;">PRECIO UNIT.</th>
                <th style="width: 16%;">PRECIO TOTAL</th>
            </tr>
        </thead>
        <tbody>
            @foreach($grupos as $areaNombre => $items)
                <tr class="area-row">
                    <td colspan="4">ÁREA: {{ strtoupper($areaNombre) }}</td>
                </tr>
                @foreach($items as $item)
                    <tr>
                        <td class="center">{{ number_format($item->cantidad, 2) }}</td>
                        <td>{{ $item->descripcion }}</td>
                        <td class="right">$ {{ number_format($item->precio_unitario, 2) }}</td>
                        <td class="right">$ {{ number_format($item->subtotal, 2) }}</td>
                    </tr>
                @endforeach
            @endforeach
        </tbody>
    </table>

    <table style="width: 100%;">
        <tr>
            <td style="width: 58%; vertical-align: top; padding-right: 10px;">
                <table class="box">
                    <tr>
                        <td class="lbl" style="width: 38%;">VIGENCIA COTIZACIÓN:</td>
                        <td>{{ $venta->vigencia ?: '-' }}</td>
                    </tr>
                    <tr>
                        <td class="lbl">FORMA DE PAGO:</td>
                        <td>{{ $venta->forma_pago ?: '-' }}</td>
                    </tr>
                    <tr>
                        <td class="lbl">TIEMPO DE ENTREGA:</td>
                        <td>{{ $venta->tiempo_entrega ?: '-' }}</td>
                    </tr>
                    <tr>
                        <td class="lbl">TIEMPO DE GARANTÍA:</td>
                        <td>{{ $venta->tiempo_garantia ?: '-' }}</td>
                    </tr>
                    <tr>
                        <td class="lbl">F.O.B.:</td>
                        <td>{{ $venta->fob ?: '-' }}</td>
                    </tr>
                    <tr>
                        <td class="lbl">NOTAS:</td>
                        <td>{{ $venta->notas ?: '-' }}</td>
                    </tr>
                </table>
            </td>
            <td style="width: 42%; vertical-align: top;">
                <table class="totales">
                    <tr>
                        <td class="lbl" style="width: 45%;">SUB-TOTAL</td>
                        <td class="right">$ {{ number_format($venta->subtotal, 2) }}</td>
                    </tr>
                    <tr>
                        <td class="lbl">DESCUENTO</td>
                        <td class="right">$ {{ number_format($venta->descuento, 2) }}</td>
                    </tr>
                    <tr>
                        <td class="lbl">IMPORTE</td>
                        <td class="right">$ {{ number_format($venta->importe, 2) }}</td>
                    </tr>
                    <tr>
                        <td class="lbl">I.V.A. (16%)</td>
                        <td class="right">$ {{ number_format($venta->iva, 2) }}</td>
                    </tr>
                    <tr>
                        <td class="lbl">TOTAL ({{ $venta->moneda }})</td>
                        <td class="right"><strong>$ {{ number_format($venta->total, 2) }}</strong></td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>