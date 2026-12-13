<?php

namespace App\Http\Controllers;

use App\Models\Banco;
use App\Models\Empleado;
use App\Models\Prestamo;
use App\Models\PrestamoAbono;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class PrestamoController extends Controller
{
    public function index(Request $request)
    {
        $estatus = $request->input('estatus', 'activo'); // activo | pagado | todos

        $prestamosRaw = Prestamo::with([
            'empleado:id,nombre',
            'banco',
            'abonos.banco',
            'abonos.usuario:id,name',
        ])
            ->when($estatus !== 'todos', fn ($q) => $q->where('estatus', $estatus))
            ->orderByDesc('fecha')
            ->orderByDesc('id')
            ->get();

        $prestamos = $prestamosRaw->map(function ($p) {
            $ultimoAbono = $p->abonos->first();
            $cuentaAbono = $ultimoAbono?->banco
                ? $this->formatearBanco($ultimoAbono->banco)
                : ($ultimoAbono ? $ultimoAbono->metodo_pago : '-');

            return [
                'id'               => $p->id,
                'fecha'            => $p->fecha->format('Y-m-d'),
                'empleado_id'      => $p->empleado_id,
                'empleado_nombre'  => $p->empleado?->nombre ?? 'Sin asignar',
                'concepto'         => $p->concepto,
                'banco_id'         => $p->banco_id,
                'cuenta_banco'     => $p->banco ? $this->formatearBanco($p->banco) : 'Efectivo / Caja',
                'importe_prestamo' => (float) $p->importe_prestamo,
                'total_abonado'    => (float) $p->total_abonado,
                'saldo_pendiente'  => (float) $p->saldo_pendiente,
                'cuenta_abono'     => $cuentaAbono,
                'estatus'          => $p->estatus,
                'abonos'           => $p->abonos->map(fn ($a) => [
                    'id'          => $a->id,
                    'fecha'       => $a->fecha->format('Y-m-d'),
                    'monto'       => (float) $a->monto,
                    'cuenta'      => $a->banco ? $this->formatearBanco($a->banco) : $a->metodo_pago,
                    'metodo_pago' => $a->metodo_pago,
                    'notas'       => $a->notas,
                    'usuario'     => $a->usuario?->name ?? '-',
                ]),
            ];
        });

        // Contadores y totales de la sucursal
        $todosSucursal = Prestamo::all(['estatus', 'importe_prestamo', 'total_abonado', 'saldo_pendiente']);

        $resumen = [
            'activos_count'   => $todosSucursal->where('estatus', 'activo')->count(),
            'pagados_count'   => $todosSucursal->where('estatus', 'pagado')->count(),
            'total_prestado'  => round((float) $todosSucursal->sum('importe_prestamo'), 2),
            'total_recuperado'=> round((float) $todosSucursal->sum('total_abonado'), 2),
            'saldo_por_cobrar'=> round((float) $todosSucursal->where('estatus', 'activo')->sum('saldo_pendiente'), 2),
        ];

        $empleados = Empleado::orderBy('nombre')
            ->get(['id', 'nombre'])
            ->map(fn ($e) => ['id' => $e->id, 'nombre' => $e->nombre]);

        $bancos = Banco::orderBy('nombre')
            ->get()
            ->map(fn ($b) => [
                'id'     => $b->id,
                'nombre' => $this->formatearBanco($b),
            ]);

        return Inertia::render('Administracion/Prestamos', [
            'prestamos' => $prestamos,
            'empleados' => $empleados,
            'bancos'    => $bancos,
            'resumen'   => $resumen,
            'filtroEstatus' => $estatus,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'fecha'            => 'required|date',
            'empleado_id'      => 'required|exists:empleados,id',
            'concepto'         => 'required|string|max:255',
            'importe_prestamo' => 'required|numeric|min:1',
            'banco_id'         => 'nullable|exists:bancos,id',
        ]);

        $importe = round((float) $validated['importe_prestamo'], 2);

        Prestamo::create([
            'user_id'          => Auth::id(),
            'fecha'            => $validated['fecha'],
            'empleado_id'      => $validated['empleado_id'],
            'concepto'         => $validated['concepto'],
            'importe_prestamo' => $importe,
            'banco_id'         => $validated['banco_id'] ?? null,
            'total_abonado'    => 0,
            'saldo_pendiente'  => $importe,
            'estatus'          => 'activo',
        ]);

        return back()->with('success', 'Préstamo registrado correctamente.');
    }

    public function update(Request $request, Prestamo $prestamo)
    {
        $validated = $request->validate([
            'fecha'            => 'required|date',
            'empleado_id'      => 'required|exists:empleados,id',
            'concepto'         => 'required|string|max:255',
            'importe_prestamo' => 'required|numeric|min:1',
            'banco_id'         => 'nullable|exists:bancos,id',
        ]);

        $prestamo->update([
            'fecha'            => $validated['fecha'],
            'empleado_id'      => $validated['empleado_id'],
            'concepto'         => $validated['concepto'],
            'importe_prestamo' => round((float) $validated['importe_prestamo'], 2),
            'banco_id'         => $validated['banco_id'] ?? null,
        ]);

        $prestamo->recalcularSaldo();

        return back()->with('success', 'Préstamo actualizado correctamente.');
    }

    public function destroy(Prestamo $prestamo)
    {
        $prestamo->delete();

        return back()->with('success', 'Préstamo eliminado correctamente.');
    }

    public function registrarAbono(Request $request, Prestamo $prestamo)
    {
        $validated = $request->validate([
            'fecha'       => 'required|date',
            'monto'       => 'required|numeric|min:0.01|max:' . $prestamo->saldo_pendiente,
            'banco_id'    => 'nullable|exists:bancos,id',
            'metodo_pago' => 'nullable|string|max:80',
            'notas'       => 'nullable|string|max:255',
        ], [
            'monto.max' => 'El abono no puede ser mayor al saldo pendiente ($' . number_format($prestamo->saldo_pendiente, 2) . ').',
        ]);

        PrestamoAbono::create([
            'prestamo_id' => $prestamo->id,
            'user_id'     => Auth::id(),
            'fecha'       => $validated['fecha'],
            'monto'       => round((float) $validated['monto'], 2),
            'banco_id'    => $validated['banco_id'] ?? null,
            'metodo_pago' => $validated['metodo_pago'] ?: 'Descuento Nómina / Transferencia',
            'notas'       => $validated['notas'] ?? null,
        ]);

        $prestamo->recalcularSaldo();

        return back()->with('success', 'Abono registrado correctamente.');
    }

    public function eliminarAbono(PrestamoAbono $abono)
    {
        $prestamo = $abono->prestamo;
        $abono->delete();

        if ($prestamo) {
            $prestamo->recalcularSaldo();
        }

        return back()->with('success', 'Abono eliminado y saldo recalculado.');
    }

    private function formatearBanco($banco): string
    {
        $nombre = $banco->nombre ?? $banco->banco ?? 'Banco';
        $cuenta = $banco->numero_cuenta ?? $banco->cuenta ?? $banco->clabe ?? '';
        $moneda = $banco->moneda ?? '';

        return trim("{$nombre} {$cuenta} {$moneda}");
    }
}