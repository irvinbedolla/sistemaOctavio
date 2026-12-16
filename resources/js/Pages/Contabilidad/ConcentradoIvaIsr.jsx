import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import {
    FileSpreadsheet,
    FileDown,
    Pencil,
    CheckCircle2,
    X,
} from 'lucide-react';

const formatDinero = (valor) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(
        Number(valor || 0)
    );

export default function ConcentradoIvaIsr({ anio, filas = [], totales = {} }) {
    const { flash } = usePage().props;
    const anioActual = new Date().getFullYear();
    const aniosDisponibles = Array.from({ length: 8 }, (_, i) => anioActual - 5 + i);

    const [mesEditando, setMesEditando] = useState(null);
    const [formImpuestos, setFormImpuestos] = useState({
        isr_retenido: 0,
        isr_sueldos: 0,
        iva_retenido: 0,
        isr_causado: 0,
        notas: '',
    });
    const [guardando, setGuardando] = useState(false);

    const cambiarAnio = (nuevoAnio) => {
        router.get(
            route('contabilidad.concentrado.index'),
            { anio: nuevoAnio },
            { preserveState: true, preserveScroll: true }
        );
    };

    const abrirModalMes = (fila) => {
        setMesEditando(fila);
        setFormImpuestos({
            isr_retenido: fila.isr_retenido || 0,
            isr_sueldos: fila.isr_sueldos || 0,
            iva_retenido: fila.iva_retenido || 0,
            isr_causado: fila.isr_causado || 0,
            notas: fila.notas || '',
        });
    };

    const guardarMes = (e) => {
        e.preventDefault();
        setGuardando(true);
        router.post(
            route('contabilidad.concentrado.guardar-mes'),
            {
                anio,
                mes: mesEditando.mes,
                ...formImpuestos,
            },
            {
                preserveScroll: true,
                onSuccess: () => setMesEditando(null),
                onFinish: () => setGuardando(false),
            }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <FileSpreadsheet className="w-6 h-6 text-[#0277bd]" />
                            Concentrado I.V.A. / I.S.R. ({anio})
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Determinación mensual de IVA trasladado vs acreditable y retenciones
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <select
                            value={anio}
                            onChange={(e) => cambiarAnio(e.target.value)}
                            className="rounded-lg border-gray-300 text-xs font-bold py-2"
                        >
                            {aniosDisponibles.map((y) => (
                                <option key={y} value={y}>
                                    Ejercicio {y}
                                </option>
                            ))}
                        </select>

                        <a
                            href={route('contabilidad.concentrado.pdf', { anio })}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 uppercase"
                        >
                            <FileDown className="w-4 h-4" />
                            Exportar PDF
                        </a>
                    </div>
                </div>
            }
        >
            <Head title={`Concentrado IVA/ISR ${anio}`} />

            {flash?.success && (
                <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>{flash.success}</span>
                </div>
            )}

            {/* KPIs ANUALES */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">IVA Trasladado (Cobros)</p>
                    <p className="text-xl font-extrabold text-gray-900 mt-1">
                        {formatDinero(totales.iva_trasladado)}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">IVA Acreditable (Pagos)</p>
                    <p className="text-xl font-extrabold text-emerald-600 mt-1">
                        {formatDinero(totales.iva_acreditable)}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">IVA Neto Anual</p>
                    <p
                        className={`text-xl font-extrabold mt-1 ${
                            Number(totales.iva_neto) > 0 ? 'text-red-600' : 'text-[#0277bd]'
                        }`}
                    >
                        {formatDinero(totales.iva_neto)}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">Total ISR Anual</p>
                    <p className="text-xl font-extrabold text-amber-600 mt-1">
                        {formatDinero(totales.isr_causado)}
                    </p>
                </div>
            </div>

            {/* TABLA MENSUAL */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-xs">
                    <thead className="bg-[#0277bd] text-white">
                        <tr>
                            <th className="px-3 py-3 text-left font-bold uppercase">Mes</th>
                            <th className="px-3 py-3 text-right font-bold uppercase">I.V.A. Trasladado</th>
                            <th className="px-3 py-3 text-right font-bold uppercase">I.V.A. Acreditable</th>
                            <th className="px-3 py-3 text-right font-bold uppercase">I.V.A. x Pagar / Favor</th>
                            <th className="px-3 py-3 text-right font-bold uppercase">ISR Retenido</th>
                            <th className="px-3 py-3 text-right font-bold uppercase">ISR por Sueldos</th>
                            <th className="px-3 py-3 text-right font-bold uppercase">IVA Retenido</th>
                            <th className="px-3 py-3 text-right font-bold uppercase">ISR</th>
                            <th className="px-3 py-3 text-center font-bold uppercase">Capturar</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filas.map((f) => (
                            <tr key={f.mes} className="hover:bg-sky-50/50">
                                <td className="px-3 py-3 font-extrabold text-gray-900">
                                    {f.mes_nombre}
                                </td>
                                <td className="px-3 py-3 text-right whitespace-nowrap text-gray-800">
                                    {formatDinero(f.iva_trasladado)}
                                </td>
                                <td className="px-3 py-3 text-right whitespace-nowrap text-emerald-700 font-semibold">
                                    {formatDinero(f.iva_acreditable)}
                                </td>
                                <td
                                    className={`px-3 py-3 text-right whitespace-nowrap font-extrabold ${
                                        f.iva_neto > 0
                                            ? 'text-red-600'
                                            : f.iva_neto < 0
                                            ? 'text-[#0277bd]'
                                            : 'text-gray-500'
                                    }`}
                                >
                                    {formatDinero(f.iva_neto)}
                                </td>
                                <td className="px-3 py-3 text-right whitespace-nowrap text-gray-700">
                                    {formatDinero(f.isr_retenido)}
                                </td>
                                <td className="px-3 py-3 text-right whitespace-nowrap text-gray-700">
                                    {formatDinero(f.isr_sueldos)}
                                </td>
                                <td className="px-3 py-3 text-right whitespace-nowrap text-gray-700">
                                    {formatDinero(f.iva_retenido)}
                                </td>
                                <td className="px-3 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                                    {formatDinero(f.isr_causado)}
                                </td>
                                <td className="px-3 py-3 text-center">
                                    <button
                                        type="button"
                                        onClick={() => abrirModalMes(f)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-sky-50 text-[#0277bd] hover:bg-sky-100 rounded-lg font-bold"
                                        title="Capturar retenciones e ISR del mes"
                                    >
                                        <Pencil className="w-3.5 h-3.5" />
                                        Editar
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="bg-gray-50 border-t-2 border-gray-200 font-extrabold">
                        <tr>
                            <td className="px-3 py-3 uppercase text-gray-700">Total Anual</td>
                            <td className="px-3 py-3 text-right text-[#0277bd] whitespace-nowrap">
                                {formatDinero(totales.iva_trasladado)}
                            </td>
                            <td className="px-3 py-3 text-right text-emerald-700 whitespace-nowrap">
                                {formatDinero(totales.iva_acreditable)}
                            </td>
                            <td className="px-3 py-3 text-right text-red-600 whitespace-nowrap">
                                {formatDinero(totales.iva_neto)}
                            </td>
                            <td className="px-3 py-3 text-right text-gray-800 whitespace-nowrap">
                                {formatDinero(totales.isr_retenido)}
                            </td>
                            <td className="px-3 py-3 text-right text-gray-800 whitespace-nowrap">
                                {formatDinero(totales.isr_sueldos)}
                            </td>
                            <td className="px-3 py-3 text-right text-gray-800 whitespace-nowrap">
                                {formatDinero(totales.iva_retenido)}
                            </td>
                            <td className="px-3 py-3 text-right text-gray-900 whitespace-nowrap">
                                {formatDinero(totales.isr_causado)}
                            </td>
                            <td></td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            {/* MODAL CAPTURA DE RETENCIONES E ISR DEL MES */}
            {mesEditando && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100 space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                            <div>
                                <h3 className="text-base font-extrabold text-gray-900">
                                    Impuestos de {mesEditando.mes_nombre} {anio}
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Captura de retenciones e ISR determinado
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMesEditando(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={guardarMes} className="space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        ISR Retenido
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formImpuestos.isr_retenido}
                                        onChange={(e) =>
                                            setFormImpuestos({
                                                ...formImpuestos,
                                                isr_retenido: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        ISR por Sueldos
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formImpuestos.isr_sueldos}
                                        onChange={(e) =>
                                            setFormImpuestos({
                                                ...formImpuestos,
                                                isr_sueldos: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        IVA Retenido
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formImpuestos.iva_retenido}
                                        onChange={(e) =>
                                            setFormImpuestos({
                                                ...formImpuestos,
                                                iva_retenido: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        ISR Causado / Pagado
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formImpuestos.isr_causado}
                                        onChange={(e) =>
                                            setFormImpuestos({
                                                ...formImpuestos,
                                                isr_causado: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-gray-700 uppercase mb-1">
                                    Notas / Acuse SAT (Opcional)
                                </label>
                                <input
                                    type="text"
                                    value={formImpuestos.notas}
                                    onChange={(e) =>
                                        setFormImpuestos({ ...formImpuestos, notas: e.target.value })
                                    }
                                    placeholder="Ej. Línea de captura pagada"
                                    className="w-full rounded-lg border-gray-300 text-xs py-2"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t">
                                <button
                                    type="button"
                                    onClick={() => setMesEditando(null)}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-bold"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={guardando}
                                    className="px-5 py-2 bg-[#0277bd] text-white rounded-lg font-bold hover:bg-[#01579b] disabled:opacity-50"
                                >
                                    {guardando ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}