import React, { useMemo, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Plus,
    Trash2,
    X,
    Printer,
    RefreshCw,
    Pencil,
    Clock,
    Compass,
} from 'lucide-react';

const COLORES = [
    { nombre: 'Azul (Montaje)', valor: '#0284c7' },
    { nombre: 'Morado (Ensayos)', valor: '#7c3aed' },
    { nombre: 'Verde (Evento)', valor: '#059669' },
    { nombre: 'Naranja (Desmontaje)', valor: '#d97706' },
    { nombre: 'Rojo (Urgente)', valor: '#dc2626' },
    { nombre: 'Gris (Apoyo)', valor: '#475569' },
];

function generarRangoFechas(inicioStr, finStr) {
    const dias = [];
    const actual = new Date(`${inicioStr}T00:00:00`);
    const fin = new Date(`${finStr}T00:00:00`);
    while (actual <= fin) {
        const y = actual.getFullYear();
        const m = String(actual.getMonth() + 1).padStart(2, '0');
        const d = String(actual.getDate()).padStart(2, '0');
        dias.push(`${y}-${m}-${d}`);
        actual.setDate(actual.getDate() + 1);
    }
    return dias;
}

export default function DiagramaIndex({
    scoutings = [],
    scoutingSeleccionado = null,
    actividades = [],
    areas = [],
    tecnicos = [],
}) {
    const [modalAbierto, setModalAbierto] = useState(false);
    const [editandoId, setEditandoId] = useState(null);

    const { data, setData, post, put, reset, processing, errors } = useForm({
        scouting_id: scoutingSeleccionado?.id || '',
        area_id: '',
        empresa: scoutingSeleccionado?.venue_nombre || '',
        responsable: '',
        titulo: '',
        fecha_inicio: scoutingSeleccionado?.fecha_evento || '',
        fecha_fin: scoutingSeleccionado?.fecha_evento || '',
        hora_inicio: '08:00',
        hora_fin: '18:00',
        color: '#0284c7',
        notas: '',
    });

    // Seleccionar un scouting de la lista
    const seleccionarScouting = (id) => {
        router.get(route('logistica.diagrama.index'), { scouting_id: id }, { preserveState: false });
    };

    const regenerarDesdeScouting = () => {
        if (!scoutingSeleccionado) return;
        if (confirm(`¿Regenerar el diagrama desde las fechas actuales de ${scoutingSeleccionado.folio}? Se reemplazarán las barras actuales.`)) {
            router.post(route('logistica.diagrama.generar', scoutingSeleccionado.id));
        }
    };

    const abrirNuevo = () => {
        setEditandoId(null);
        setData({
            scouting_id: scoutingSeleccionado?.id || '',
            area_id: '',
            empresa: scoutingSeleccionado?.venue_nombre || '',
            responsable: '',
            titulo: '',
            fecha_inicio: scoutingSeleccionado?.fecha_evento || new Date().toISOString().slice(0, 10),
            fecha_fin: scoutingSeleccionado?.fecha_evento || new Date().toISOString().slice(0, 10),
            hora_inicio: '08:00',
            hora_fin: '18:00',
            color: '#0284c7',
            notas: '',
        });
        setModalAbierto(true);
    };

    const abrirEditar = (act) => {
        setEditandoId(act.id);
        setData({
            scouting_id: act.scouting_id || scoutingSeleccionado?.id || '',
            area_id: act.area_id || '',
            empresa: act.empresa || '',
            responsable: act.responsable || '',
            titulo: act.titulo,
            fecha_inicio: act.fecha_inicio,
            fecha_fin: act.fecha_fin,
            hora_inicio: act.hora_inicio,
            hora_fin: act.hora_fin,
            color: act.color || '#0284c7',
            notas: act.notas || '',
        });
        setModalAbierto(true);
    };

    const guardar = (e) => {
        e.preventDefault();
        if (editandoId) {
            put(route('logistica.diagrama.update', editandoId), {
                onSuccess: () => {
                    setModalAbierto(false);
                    reset();
                },
            });
        } else {
            post(route('logistica.diagrama.store'), {
                onSuccess: () => {
                    setModalAbierto(false);
                    reset();
                },
            });
        }
    };

    const eliminar = (id) => {
        if (confirm('¿Eliminar esta actividad del diagrama y del calendario?')) {
            router.delete(route('logistica.diagrama.destroy', id));
        }
    };

    // Rango de días del Gantt
    const diasGantt = useMemo(() => {
        if (actividades.length === 0) return [];
        const inicios = actividades.map((a) => a.fecha_inicio).sort();
        const fines = actividades.map((a) => a.fecha_fin).sort();
        return generarRangoFechas(inicios[0], fines[fines.length - 1]);
    }, [actividades]);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <Compass className="w-6 h-6 text-[#0277bd]" />
                            Diagrama de Gantt - Logística
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Selecciona un Scouting para generar, editar e imprimir su cronograma de tiempos
                        </p>
                    </div>

                    {scoutingSeleccionado && (
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={regenerarDesdeScouting}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                            >
                                <RefreshCw className="w-3.5 h-3.5" />
                                Regenerar
                            </button>
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[#0277bd] text-[#0277bd] bg-white hover:bg-sky-50"
                            >
                                <Printer className="w-3.5 h-3.5" />
                                Imprimir Gantt
                            </button>
                            <button
                                type="button"
                                onClick={abrirNuevo}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0277bd] text-white hover:bg-[#01579b]"
                            >
                                <Plus className="w-4 h-4" />
                                Agregar Actividad
                            </button>
                        </div>
                    )}
                </div>
            }
        >
            <Head title="Diagrama de Logística (Gantt)" />

            {/* Selector de Scoutings (se oculta al imprimir) */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-6 print:hidden">
                <h3 className="text-xs font-bold uppercase text-gray-500 mb-3">
                    Scoutings Programados ({scoutings.length})
                </h3>
                {scoutings.length === 0 ? (
                    <p className="text-sm text-gray-400">No hay scoutings registrados en esta sucursal.</p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {scoutings.map((s) => {
                            const activo = scoutingSeleccionado?.id === s.id;
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => seleccionarScouting(s.id)}
                                    className={`text-left p-3 rounded-lg border transition-all ${
                                        activo
                                            ? 'border-[#0277bd] bg-sky-50 ring-1 ring-[#0277bd]'
                                            : 'border-gray-200 hover:border-[#0277bd]/50 hover:bg-gray-50'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-extrabold text-[#0277bd]">{s.folio}</span>
                                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                                            {s.estatus}
                                        </span>
                                    </div>
                                    <p className="text-sm font-bold text-gray-800 truncate mt-1">{s.evento}</p>
                                    <p className="text-[11px] text-gray-500 truncate">
                                        {s.venue_nombre} · {s.fecha_evento || 'Sin fecha'}
                                    </p>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Área Imprimible del Gantt */}
            {scoutingSeleccionado && (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 print:border-0 print:shadow-none print:p-0">
                    {/* Encabezado del evento */}
                    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-gray-200 pb-4 mb-4">
                        <div>
                            <p className="text-xs font-bold text-[#0277bd] uppercase">
                                Cronograma Operativo · {scoutingSeleccionado.folio}
                            </p>
                            <h3 className="text-xl font-extrabold text-gray-900">
                                {scoutingSeleccionado.evento}
                            </h3>
                            <p className="text-xs text-gray-600 mt-0.5">
                                Cliente: <strong>{scoutingSeleccionado.cliente_nombre}</strong> · Venue:{' '}
                                <strong>{scoutingSeleccionado.venue_nombre}</strong>
                            </p>
                        </div>
                        <p className="text-[11px] text-gray-400">
                            Impreso el {new Date().toLocaleDateString('es-MX')}
                        </p>
                    </div>

                    {/* Tabla Gantt */}
                    {actividades.length === 0 ? (
                        <div className="py-10 text-center text-sm text-gray-400">
                            Este scouting aún no tiene actividades. Da clic en "Agregar Actividad" o "Regenerar".
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse min-w-[780px] text-xs">
                                <thead>
                                    <tr className="bg-gray-50 border-y border-gray-200">
                                        <th className="text-left px-3 py-2 font-bold text-gray-700 w-[230px] border-r border-gray-200">
                                            Actividad / Área / Responsable
                                        </th>
                                        <th className="text-center px-2 py-2 font-bold text-gray-700 w-[95px] border-r border-gray-200">
                                            Horario
                                        </th>
                                        {diasGantt.map((dia) => (
                                            <th
                                                key={dia}
                                                className="text-center px-1 py-2 font-bold text-gray-600 border-r border-gray-200 min-w-[68px]"
                                            >
                                                {dia.slice(5)}
                                            </th>
                                        ))}
                                        <th className="text-center px-2 py-2 font-bold text-gray-700 w-[70px] print:hidden">
                                            Acciones
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {actividades.map((act) => (
                                        <tr key={act.id} className="border-b border-gray-100 hover:bg-gray-50/70">
                                            <td className="px-3 py-2.5 border-r border-gray-200">
                                                <p className="font-bold text-gray-900">{act.titulo}</p>
                                                <p className="text-[11px] text-gray-500">
                                                    {act.area_nombre}
                                                    {act.responsable ? ` · ${act.responsable}` : ''}
                                                </p>
                                            </td>
                                            <td className="text-center px-2 py-2.5 border-r border-gray-200 font-semibold text-gray-700 whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock className="w-3 h-3 text-gray-400" />
                                                    {act.hora_inicio}-{act.hora_fin}
                                                </span>
                                            </td>
                                            {diasGantt.map((dia) => {
                                                const activo = dia >= act.fecha_inicio && dia <= act.fecha_fin;
                                                const esInicio = dia === act.fecha_inicio;
                                                const esFin = dia === act.fecha_fin;
                                                return (
                                                    <td key={dia} className="p-0 border-r border-gray-100 relative h-10">
                                                        {activo && (
                                                            <div
                                                                style={{ backgroundColor: act.color }}
                                                                className={`h-6 mx-0.5 flex items-center justify-center text-white text-[10px] font-bold ${
                                                                    esInicio && esFin
                                                                        ? 'rounded'
                                                                        : esInicio
                                                                        ? 'rounded-l -mr-0.5'
                                                                        : esFin
                                                                        ? 'rounded-r -ml-0.5'
                                                                        : '-mx-0.5 rounded-none'
                                                                }`}
                                                            >
                                                                {esInicio ? act.hora_inicio : ''}
                                                            </div>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                            <td className="px-2 py-2 text-center print:hidden">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => abrirEditar(act)}
                                                        className="text-gray-500 hover:text-[#0277bd]"
                                                        title="Editar"
                                                    >
                                                        <Pencil className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => eliminar(act.id)}
                                                        className="text-gray-500 hover:text-red-600"
                                                        title="Eliminar"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Modal Agregar / Editar Actividad */}
            {modalAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
                    <div className="bg-white rounded-xl shadow-xl max-w-lg w-full overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b">
                            <h3 className="font-bold text-gray-800">
                                {editandoId ? 'Editar Actividad' : 'Agregar Actividad'}
                            </h3>
                            <button onClick={() => setModalAbierto(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={guardar} className="p-6 space-y-3.5">
                            <div>
                                <label className="text-xs font-bold text-gray-700">Nombre / Etapa *</label>
                                <input
                                    type="text"
                                    value={data.titulo}
                                    onChange={(e) => setData('titulo', e.target.value)}
                                    className="w-full mt-1 rounded-lg border-gray-300 text-sm"
                                />
                                {errors.titulo && <p className="text-red-500 text-xs mt-1">{errors.titulo}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-gray-700">Área</label>
                                    <select
                                        value={data.area_id}
                                        onChange={(e) => setData('area_id', e.target.value)}
                                        className="w-full mt-1 rounded-lg border-gray-300 text-sm"
                                    >
                                        <option value="">General</option>
                                        {areas.map((a) => (
                                            <option key={a.id} value={a.id}>{a.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700">Color</label>
                                    <select
                                        value={data.color}
                                        onChange={(e) => setData('color', e.target.value)}
                                        className="w-full mt-1 rounded-lg border-gray-300 text-sm"
                                    >
                                        {COLORES.map((c) => (
                                            <option key={c.valor} value={c.valor}>{c.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-gray-700">Responsable / Técnico</label>
                                    <select
                                        value={data.responsable}
                                        onChange={(e) => setData('responsable', e.target.value)}
                                        className="w-full mt-1 rounded-lg border-gray-300 text-sm"
                                    >
                                        <option value="">-- Seleccionar Técnico --</option>
                                        {tecnicos.map((t) => (
                                            <option key={t.id} value={t.nombre}>
                                                {t.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700">Venue / Empresa</label>
                                    <input
                                        type="text"
                                        value={data.empresa}
                                        onChange={(e) => setData('empresa', e.target.value)}
                                        className="w-full mt-1 rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-gray-700">Fecha inicio</label>
                                    <input
                                        type="date"
                                        value={data.fecha_inicio}
                                        onChange={(e) => setData('fecha_inicio', e.target.value)}
                                        className="w-full mt-1 rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700">Fecha fin</label>
                                    <input
                                        type="date"
                                        value={data.fecha_fin}
                                        onChange={(e) => setData('fecha_fin', e.target.value)}
                                        className="w-full mt-1 rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-gray-700">Hora inicio</label>
                                    <input
                                        type="time"
                                        value={data.hora_inicio}
                                        onChange={(e) => setData('hora_inicio', e.target.value)}
                                        className="w-full mt-1 rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700">Hora fin</label>
                                    <input
                                        type="time"
                                        value={data.hora_fin}
                                        onChange={(e) => setData('hora_fin', e.target.value)}
                                        className="w-full mt-1 rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t">
                                <button
                                    type="button"
                                    onClick={() => setModalAbierto(false)}
                                    className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2 text-sm font-semibold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b]"
                                >
                                    {editandoId ? 'Actualizar' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}