<?php

namespace App\Http\Controllers;

use App\Mail\CajaChicaCorteMail;
use App\Models\CajaChicaIncremento;
use App\Models\CajaChicaMovimiento;
use App\Models\Empleado;
use App\Models\Empresa;
use App\Models\Sucursal;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use App\Models\Proveedor;

class CajaChicaController extends Controller
{
    private const MESES = [
        1 => 'Enero', 2 => 'Febrero', 3 => 'Marzo', 4 => 'Abril',
        5 => 'Mayo', 6 => 'Junio', 7 => 'Julio', 8 => 'Agosto',
        9 => 'Septiembre', 10 => 'Octubre', 11 => 'Noviembre', 12 => 'Diciembre',
    ];

    public function index(Request $request)
    {
        $mes  = (int) ($request->input('mes') ?: now()->month);
        $anio = (int) ($request->input('anio') ?: now()->year);

        $datos = $this->obtenerDatosPeriodo($mes, $anio);

        // Empleados activos de la sucursal actual (BelongsToSucursal filtra automáticamente)
        $empleados = Empleado::orderBy('nombre')
            ->get(['id', 'nombre'])
            ->map(fn ($e) => [
                'id'     => $e->id,
                'nombre' => $e->nombre,
            ]);

        $proveedores = Proveedor::orderBy('nombre_comercial')
            ->get(['id', 'nombre_comercial', 'rfc'])
            ->map(fn ($p) => [
                'id'     => $p->id,
                'nombre' => $p->nombre_comercial,
                'rfc'    => $p->rfc ?? '',
            ]);

        return Inertia::render('Administracion/CajaChica', [
            ...$datos,
            'empleados' => $empleados,
            'proveedores' => $proveedores,
            'filtros'   => [
                'mes'  => $mes,
                'anio' => $anio,
            ],
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'fecha'       => 'required|date',
            'proveedor'   => 'nullable|string|max:180',
            'factura'     => 'nullable|string|max:80',
            'material'    => 'required|string',
            'empleado_id' => 'nullable|exists:empleados,id',
            'importe'     => 'required|numeric|min:0',
            'iva'         => 'nullable|numeric|min:0',
            'ieps'        => 'nullable|numeric|min:0',
            'comprobante' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:5120',
        ]);

        $fecha = Carbon::parse($validated['fecha']);
        $importe = round((float) $validated['importe'], 2);
        $iva     = round((float) ($validated['iva'] ?? 0), 2);
        $ieps    = round((float) ($validated['ieps'] ?? 0), 2);
        $total   = round($importe + $iva + $ieps, 2);

        $path = null;
        if ($request->hasFile('comprobante')) {
            $path = $request->file('comprobante')->store('administracion/caja_chica', 'public');
        }

        CajaChicaMovimiento::create([
            'user_id'          => Auth::id(),
            'empleado_id'      => $validated['empleado_id'] ?? null,
            'fecha'            => $fecha->toDateString(),
            'periodo_mes'      => $fecha->month,
            'periodo_anio'     => $fecha->year,
            'proveedor'        => $validated['proveedor'] ?: 'S/P',
            'factura'          => $validated['factura'] ?: 'S/F',
            'material'         => $validated['material'],
            'importe'          => $importe,
            'iva'              => $iva,
            'ieps'             => $ieps,
            'total'            => $total,
            'comprobante_path' => $path,
        ]);

        return back()->with('success', 'Gasto de caja chica registrado correctamente.');
    }

    public function update(Request $request, CajaChicaMovimiento $movimiento)
    {
        $validated = $request->validate([
            'fecha'       => 'required|date',
            'proveedor'   => 'nullable|string|max:180',
            'factura'     => 'nullable|string|max:80',
            'material'    => 'required|string',
            'empleado_id' => 'nullable|exists:empleados,id',
            'importe'     => 'required|numeric|min:0',
            'iva'         => 'nullable|numeric|min:0',
            'ieps'        => 'nullable|numeric|min:0',
            'comprobante' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:5120',
        ]);

        $fecha = Carbon::parse($validated['fecha']);
        $importe = round((float) $validated['importe'], 2);
        $iva     = round((float) ($validated['iva'] ?? 0), 2);
        $ieps    = round((float) ($validated['ieps'] ?? 0), 2);
        $total   = round($importe + $iva + $ieps, 2);

        $path = $movimiento->comprobante_path;
        if ($request->hasFile('comprobante')) {
            if ($path) {
                Storage::disk('public')->delete($path);
            }
            $path = $request->file('comprobante')->store('administracion/caja_chica', 'public');
        }

        $movimiento->update([
            'empleado_id'      => $validated['empleado_id'] ?? null,
            'fecha'            => $fecha->toDateString(),
            'periodo_mes'      => $fecha->month,
            'periodo_anio'     => $fecha->year,
            'proveedor'        => $validated['proveedor'] ?: 'S/P',
            'factura'          => $validated['factura'] ?: 'S/F',
            'material'         => $validated['material'],
            'importe'          => $importe,
            'iva'              => $iva,
            'ieps'             => $ieps,
            'total'            => $total,
            'comprobante_path' => $path,
        ]);

        return back()->with('success', 'Gasto actualizado correctamente.');
    }

    public function destroy(CajaChicaMovimiento $movimiento)
    {
        if ($movimiento->comprobante_path) {
            Storage::disk('public')->delete($movimiento->comprobante_path);
        }

        $movimiento->delete();

        return back()->with('success', 'Gasto eliminado correctamente.');
    }

    public function guardarFondoInicial(Request $request)
    {
        $validated = $request->validate([
            'mes'      => 'required|integer|min:1|max:12',
            'anio'     => 'required|integer|min:2020|max:2099',
            'cantidad' => 'required|numeric|min:0',
        ]);

        $sucursalId = CajaChicaIncremento::resolverSucursalActivaId()
            ?? Sucursal::where('activo', true)->value('id');

        CajaChicaIncremento::updateOrCreate(
            [
                'sucursal_id'  => $sucursalId,
                'periodo_mes'  => $validated['mes'],
                'periodo_anio' => $validated['anio'],
                'tipo'         => 'fondo_inicial',
            ],
            [
                'user_id'  => Auth::id(),
                'fecha'    => Carbon::create($validated['anio'], $validated['mes'], 1)->toDateString(),
                'cantidad' => round((float) $validated['cantidad'], 2),
                'motivo'   => 'Saldo inicial de apertura del periodo',
                'estatus'  => 'aprobado',
            ]
        );

        return back()->with('success', 'Saldo inicial actualizado correctamente.');
    }

    public function solicitarIncremento(Request $request)
    {
        $validated = $request->validate([
            'fecha'    => 'required|date',
            'cantidad' => 'required|numeric|min:1',
            'motivo'   => 'required|string|max:255',
        ]);

        $fecha = Carbon::parse($validated['fecha']);

        CajaChicaIncremento::create([
            'user_id'      => Auth::id(),
            'fecha'        => $fecha->toDateString(),
            'periodo_mes'  => $fecha->month,
            'periodo_anio' => $fecha->year,
            'tipo'         => 'incremento',
            'cantidad'     => round((float) $validated['cantidad'], 2),
            'motivo'       => $validated['motivo'],
            'estatus'      => 'pendiente',
        ]);

        return back()->with('success', 'Solicitud de incremento registrada.');
    }

    public function cambiarEstatusIncremento(Request $request, CajaChicaIncremento $incremento)
    {
        $validated = $request->validate([
            'estatus' => 'required|in:aprobado,rechazado,pendiente',
        ]);

        $incremento->update(['estatus' => $validated['estatus']]);

        return back()->with('success', 'Estatus de incremento actualizado.');
    }

    public function generarPdf(Request $request)
    {
        $mes  = (int) ($request->input('mes') ?: now()->month);
        $anio = (int) ($request->input('anio') ?: now()->year);

        $datos = $this->obtenerDatosPeriodo($mes, $anio);
        $sucursal = $this->obtenerSucursalActual();
        $empresa  = session('empresa_activa_id') ? Empresa::find(session('empresa_activa_id')) : Empresa::first();

        $pdf = Pdf::loadView('pdf.caja_chica', [
            ...$datos,
            'sucursal' => $sucursal,
            'empresa'  => $empresa,
        ])->setPaper('letter', 'landscape');

        $slugSucursal = $sucursal ? str($sucursal->nombre)->slug() : 'general';
        return $pdf->stream("caja-chica-{$slugSucursal}-{$anio}-" . str_pad($mes, 2, '0', STR_PAD_LEFT) . ".pdf");
    }

    public function enviarCorreo(Request $request)
    {
        $validated = $request->validate([
            'mes'     => 'required|integer|min:1|max:12',
            'anio'    => 'required|integer|min:2020|max:2099',
            'correo'  => 'required|email',
        ]);

        $mes  = (int) $validated['mes'];
        $anio = (int) $validated['anio'];

        $datos = $this->obtenerDatosPeriodo($mes, $anio);
        $sucursal = $this->obtenerSucursalActual();
        $empresa  = session('empresa_activa_id') ? Empresa::find(session('empresa_activa_id')) : Empresa::first();

        $pdf = Pdf::loadView('pdf.caja_chica', [
            ...$datos,
            'sucursal' => $sucursal,
            'empresa'  => $empresa,
        ])->setPaper('letter', 'landscape');

        $sucursalNombre = $sucursal ? $sucursal->nombre : 'Todas las Sucursales';
        $filename = "caja-chica-" . str($sucursalNombre)->slug() . "-{$anio}-" . str_pad($mes, 2, '0', STR_PAD_LEFT) . ".pdf";

        Mail::to($validated['correo'])->send(
            new CajaChicaCorteMail(
                periodoTexto: $datos['periodoTexto'],
                sucursalNombre: $sucursalNombre,
                resumen: $datos['resumen'],
                pdfBinary: $pdf->output(),
                pdfFilename: $filename
            )
        );

        return back()->with('success', "Reporte enviado correctamente a {$validated['correo']}.");
    }

    private function obtenerDatosPeriodo(int $mes, int $anio): array
    {
        $saldoInicial = (float) CajaChicaIncremento::where('periodo_mes', $mes)
            ->where('periodo_anio', $anio)
            ->where('tipo', 'fondo_inicial')
            ->where('estatus', 'aprobado')
            ->sum('cantidad');

        $incrementos = CajaChicaIncremento::with('usuario:id,name')
            ->where('periodo_mes', $mes)
            ->where('periodo_anio', $anio)
            ->where('tipo', 'incremento')
            ->orderByDesc('fecha')
            ->orderByDesc('id')
            ->get();

        $incrementosAprobados = (float) $incrementos
            ->where('estatus', 'aprobado')
            ->sum('cantidad');

        $movimientosRaw = CajaChicaMovimiento::with('empleado:id,nombre')
            ->where('periodo_mes', $mes)
            ->where('periodo_anio', $anio)
            ->orderBy('fecha')
            ->orderBy('id')
            ->get();

        // Cálculo de saldo acumulado fila por fila
        $saldoCorriente = $saldoInicial + $incrementosAprobados;
        $movimientos = $movimientosRaw->map(function ($mov) use (&$saldoCorriente) {
            $saldoCorriente -= (float) $mov->total;
            $encargado = $mov->empleado ? $mov->empleado->nombre : 'No asignado';

            return [
                'id'               => $mov->id,
                'fecha'            => $mov->fecha->format('Y-m-d'),
                'proveedor'        => $mov->proveedor,
                'factura'          => $mov->factura,
                'material'         => $mov->material,
                'empleado_id'      => $mov->empleado_id,
                'encargado'        => $encargado,
                'importe'          => (float) $mov->importe,
                'iva'              => (float) $mov->iva,
                'ieps'             => (float) $mov->ieps,
                'total'            => (float) $mov->total,
                'saldo_acumulado'  => round($saldoCorriente, 2),
                'comprobante_url'  => $mov->comprobante_path ? Storage::url($mov->comprobante_path) : null,
            ];
        });

        $totalGastos = (float) $movimientosRaw->sum('total');
        $saldoDisponible = round($saldoInicial + $incrementosAprobados - $totalGastos, 2);

        $fechaCorte = Carbon::create($anio, $mes, 1)->endOfMonth()->format('d-m-Y');
        $periodoTexto = (self::MESES[$mes] ?? '') . " {$anio}";

        return [
            'movimientos'  => $movimientos,
            'incrementos'  => $incrementos,
            'periodoTexto' => $periodoTexto,
            'fechaCorte'   => $fechaCorte,
            'resumen'      => [
                'saldo_inicial'         => round($saldoInicial, 2),
                'incrementos_aprobados' => round($incrementosAprobados, 2),
                'incrementos_pendientes'=> $incrementos->where('estatus', 'pendiente')->count(),
                'total_gastos'          => round($totalGastos, 2),
                'saldo_disponible'      => $saldoDisponible,
            ],
        ];
    }

    private function obtenerSucursalActual(): ?Sucursal
    {
        $id = CajaChicaMovimiento::resolverSucursalActivaId();
        return $id ? Sucursal::find($id) : null;
    }
}