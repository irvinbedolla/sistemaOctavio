<?php

namespace App\Http\Controllers;

use App\Models\PerfilEmpleado;
use App\Models\Puesto;
use App\Models\Empresa;
use App\Mail\PerfilVacanteMail;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use App\Models\EvaluacionEmpleado;
use App\Models\Empleado;
use Illuminate\Support\Facades\Storage;
use App\Models\IncentivoEmpleado;
use App\Models\Agencia;

class RecursosHumanosController extends Controller
{
    public function index()
    {
        return Inertia::render('RecursosHumanos/Index', [
            'perfiles' => PerfilEmpleado::with('puesto:id,nombre')
                ->orderBy('id', 'desc')
                ->get(),
            'puestos' => Puesto::orderBy('nombre')->get(['id', 'nombre']),
            'evaluaciones' => EvaluacionEmpleado::with('empleado')
                ->orderBy('fecha_evaluacion', 'desc')
                ->orderBy('id', 'desc')
                ->get(),
            'empleados' => Empleado::orderBy('nombre')
                ->get(),
            'incentivos' => IncentivoEmpleado::with('empleado')
                ->orderBy('fecha_fin', 'desc')
                ->orderBy('id', 'desc')
                ->get(),
            'agencias' => Agencia::orderBy('razon_social')->get(),
        ]);
    }

    // ================= EVALUACIÓN DE EMPLEADOS =================

    public function storeEvaluacion(Request $request)
    {
        $request->validate([
            'empleado_ids' => 'required|array|min:1',
            'empleado_ids.*' => 'exists:empleados,id',
            'evaluador' => 'required|string|max:255',
            'fecha_evaluacion' => 'required|date',
            'puntos' => 'nullable|array|max:10',
        ]);

        foreach ($request->empleado_ids as $empleadoId) {
            EvaluacionEmpleado::create([
                'empleado_id' => $empleadoId,
                'evaluador' => $request->evaluador,
                'fecha_evaluacion' => $request->fecha_evaluacion,
                'puntos' => $request->puntos ?? [],
            ]);
        }

        $total = count($request->empleado_ids);
        return back()->with('success', "Se registró la evaluación para {$total} empleado(s).");
    }

    public function updateEvaluacion(Request $request, EvaluacionEmpleado $evaluacion)
    {
        $request->validate([
            'empleado_id' => 'required|exists:empleados,id',
            'evaluador' => 'required|string|max:255',
            'fecha_evaluacion' => 'required|date',
            'puntos' => 'nullable|array|max:10',
        ]);

        $evaluacion->update([
            'empleado_id' => $request->empleado_id,
            'evaluador' => $request->evaluador,
            'fecha_evaluacion' => $request->fecha_evaluacion,
            'puntos' => $request->puntos ?? [],
        ]);

        return back()->with('success', 'Evaluación actualizada correctamente.');
    }

    public function destroyEvaluacion(EvaluacionEmpleado $evaluacion)
    {
        if ($evaluacion->archivo_firmado_path) {
            Storage::disk('public')->delete($evaluacion->archivo_firmado_path);
        }
        $evaluacion->delete();

        return back()->with('success', 'Evaluación eliminada.');
    }

    public function generarPdfEvaluacion(EvaluacionEmpleado $evaluacion)
    {
        $evaluacion->load('empleado');
        $empresa = session('empresa_activa_id')
            ? Empresa::find(session('empresa_activa_id'))
            : Empresa::first();

        $pdf = Pdf::loadView('pdf.evaluacion-empleado', compact('evaluacion', 'empresa'))
            ->setPaper('letter', 'portrait');

        $slug = str($evaluacion->empleado?->nombre_completo ?? 'empleado')->slug();

        return $pdf->stream("Evaluacion_{$slug}.pdf");
    }

    public function subirArchivoEvaluacion(Request $request, EvaluacionEmpleado $evaluacion)
    {
        $request->validate([
            'archivo_firmado' => 'required|mimes:pdf,jpg,jpeg,png|max:10240',
        ]);

        if ($evaluacion->archivo_firmado_path) {
            Storage::disk('public')->delete($evaluacion->archivo_firmado_path);
        }

        $ruta = $request->file('archivo_firmado')->store('rh/evaluaciones-firmadas', 'public');
        $evaluacion->update(['archivo_firmado_path' => $ruta]);

        return back()->with('success', 'Evaluación firmada subida correctamente.');
    }

    public function storePerfil(Request $request)
    {
        $request->validate([
            'puesto_id' => 'required|exists:puestos,id',
            'vacantes' => 'required|integer|min:0',
            'correo_envio' => 'nullable|email|max:255',
            'funciones' => 'nullable|array|max:10',
        ]);

        PerfilEmpleado::create($request->all());

        return back()->with('success', 'Perfil de empleado registrado correctamente.');
    }

    public function updatePerfil(Request $request, PerfilEmpleado $perfil)
    {
        $request->validate([
            'puesto_id' => 'required|exists:puestos,id',
            'vacantes' => 'required|integer|min:0',
            'correo_envio' => 'nullable|email|max:255',
            'funciones' => 'nullable|array|max:10',
        ]);

        $perfil->update($request->all());

        return back()->with('success', 'Perfil de empleado actualizado.');
    }

    public function destroyPerfil(PerfilEmpleado $perfil)
    {
        $perfil->delete();

        return back()->with('success', 'Perfil eliminado.');
    }

    public function generarPdf(PerfilEmpleado $perfil)
    {
        $perfil->load('puesto');
        $empresa = session('empresa_activa_id')
            ? Empresa::find(session('empresa_activa_id'))
            : Empresa::first();

        $pdf = Pdf::loadView('pdf.perfil-empleado', compact('perfil', 'empresa'))
            ->setPaper('letter', 'portrait');

        $slug = str($perfil->puesto?->nombre ?? 'perfil')->slug();

        return $pdf->stream("Perfil_Vacante_{$slug}.pdf");
    }

    public function enviarCorreo(Request $request, PerfilEmpleado $perfil)
    {
        $request->validate([
            'correo_destino' => 'required|email',
        ]);

        $perfil->load('puesto');
        $empresa = session('empresa_activa_id')
            ? Empresa::find(session('empresa_activa_id'))
            : Empresa::first();

        $pdfBinary = Pdf::loadView('pdf.perfil-empleado', compact('perfil', 'empresa'))
            ->setPaper('letter', 'portrait')
            ->output();

        Mail::to($request->correo_destino)->send(
            new PerfilVacanteMail($perfil, $pdfBinary, $empresa)
        );

        // Guardar correo si no tenía uno registrado
        if (!$perfil->correo_envio) {
            $perfil->update(['correo_envio' => $request->correo_destino]);
        }

        return back()->with('success', "Perfil enviado por correo a {$request->correo_destino}.");
    }

    // ================= INCENTIVOS DE EMPLEADOS =================

    public function storeIncentivo(Request $request)
    {
        $request->validate([
            'empleado_id' => 'required|exists:empleados,id',
            'incentivo' => 'required|string|max:255',
            'motivo' => 'nullable|string|max:255',
            'logro' => 'nullable|string',
            'meta' => 'nullable|string',
            'fecha_inicio' => 'required|date',
            'fecha_fin' => 'required|date|after_or_equal:fecha_inicio',
        ]);

        IncentivoEmpleado::create([
            'empleado_id' => $request->empleado_id,
            'incentivo' => $request->incentivo,
            'motivo' => $request->motivo,
            'logro' => $request->logro,
            'meta' => $request->meta,
            'fecha_inicio' => $request->fecha_inicio,
            'fecha_fin' => $request->fecha_fin,
            'estatus_objetivo' => $request->estatus_objetivo ?? 'pendiente',
        ]);

        return back()->with('success', 'Incentivo registrado correctamente.');
    }

    public function updateIncentivo(Request $request, IncentivoEmpleado $incentivo)
    {
        $request->validate([
            'empleado_id' => 'required|exists:empleados,id',
            'incentivo' => 'required|string|max:255',
            'motivo' => 'nullable|string|max:255',
            'logro' => 'nullable|string',
            'meta' => 'nullable|string',
            'fecha_inicio' => 'required|date',
            'fecha_fin' => 'required|date|after_or_equal:fecha_inicio',
            'estatus_objetivo' => 'required|in:pendiente,logrado,no_logrado',
        ]);

        $incentivo->update($request->all());

        return back()->with('success', 'Incentivo actualizado correctamente.');
    }

    public function cambiarEstatusIncentivo(Request $request, IncentivoEmpleado $incentivo)
    {
        $request->validate([
            'estatus_objetivo' => 'required|in:pendiente,logrado,no_logrado',
        ]);

        $incentivo->update([
            'estatus_objetivo' => $request->estatus_objetivo,
        ]);

        return back()->with('success', 'Estatus del objetivo actualizado.');
    }

    public function destroyIncentivo(IncentivoEmpleado $incentivo)
    {
        $incentivo->delete();

        return back()->with('success', 'Incentivo eliminado.');
    }

    // ================= AGENCIAS DE RECLUTAMIENTO / FREELANCE =================

    public function storeAgencia(Request $request)
    {
        $request->validate([
            'razon_social' => 'required|string|max:255',
            'contacto' => 'nullable|string|max:255',
            'telefono' => 'nullable|string|max:50',
            'celular' => 'nullable|string|max:50',
            'correo' => 'nullable|email|max:255',
            'web_site' => 'nullable|string|max:255',
        ]);

        Agencia::create($request->all());

        return back()->with('success', 'Agencia registrada correctamente.');
    }

    public function updateAgencia(Request $request, Agencia $agencia)
    {
        $request->validate([
            'razon_social' => 'required|string|max:255',
            'contacto' => 'nullable|string|max:255',
            'telefono' => 'nullable|string|max:50',
            'celular' => 'nullable|string|max:50',
            'correo' => 'nullable|email|max:255',
            'web_site' => 'nullable|string|max:255',
        ]);

        $agencia->update($request->all());

        return back()->with('success', 'Agencia actualizada correctamente.');
    }

    public function destroyAgencia(Agencia $agencia)
    {
        $agencia->delete();

        return back()->with('success', 'Agencia eliminada.');
    }
}