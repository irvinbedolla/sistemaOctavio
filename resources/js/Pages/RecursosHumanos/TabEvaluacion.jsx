import React, { useState, useMemo } from 'react';
import { useForm, router, usePage } from '@inertiajs/react';
import {
    ClipboardCheck,
    Plus,
    Pencil,
    Trash2,
    X,
    FileText,
    Upload,
    CheckCircle2,
    Users,
    ListChecks,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

export default function TabEvaluacion({ evaluaciones = [], empleados = [] }) {
    const { auth } = usePage().props;
    const [vistaFormulario, setVistaFormulario] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [filtroAreaEmpleado, setFiltroAreaEmpleado] = useState('');

    // Modal para subir evaluación firmada posterior al registro
    const [modalSubirEval, setModalSubirEval] = useState(null);
    const [archivoFirmado, setArchivoFirmado] = useState(null);
    const [subiendoArchivo, setSubiendoArchivo] = useState(false);

    const nombreEmpleado = (emp) => emp?.nombre || '-';

    const evaluacionesPlanas = useMemo(
        () =>
            evaluaciones.map((ev) => ({
                ...ev,
                empleadoNombre: nombreEmpleado(ev.empleado),
                areaNombre: ev.empleado?.area?.nombre || ev.empleado?.area || '-',
                puestoNombre: ev.empleado?.puesto?.nombre || ev.empleado?.puesto || '-',
            })),
        [evaluaciones]
    );

    const {
        busqueda,
        setBusqueda,
        paginaActual,
        setPaginaActual,
        porPagina,
        setPorPagina,
        filtrados,
        paginados,
        totalPaginas,
        indiceInicio,
    } = useClientPagination(
        evaluacionesPlanas,
        ['empleadoNombre', 'areaNombre', 'puestoNombre', 'evaluador', 'fecha_evaluacion'],
        15
    );

    const hoy = new Date().toISOString().slice(0, 10);

    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm({
        empleado_ids: [],
        empleado_id: '',
        evaluador: auth?.user?.name || '',
        fecha_evaluacion: hoy,
        puntos: Array(10).fill(''),
    });

    const areasUnicas = useMemo(() => {
        const setAreas = new Set(
            empleados.map((e) => e.area?.nombre || e.area).filter(Boolean)
        );
        return Array.from(setAreas).sort();
    }, [empleados]);

    const empleadosFiltrados = useMemo(() => {
        if (!filtroAreaEmpleado) return empleados;
        return empleados.filter(
            (e) => (e.area?.nombre || e.area) === filtroAreaEmpleado
        );
    }, [empleados, filtroAreaEmpleado]);

    const toggleEmpleadoSeleccion = (id) => {
        const existe = data.empleado_ids.includes(id);
        setData(
            'empleado_ids',
            existe ? data.empleado_ids.filter((item) => item !== id) : [...data.empleado_ids, id]
        );
    };

    const seleccionarTodosFiltrados = () => {
        const idsVisibles = empleadosFiltrados.map((e) => e.id);
        const todosMarcados = idsVisibles.every((id) => data.empleado_ids.includes(id));
        if (todosMarcados) {
            setData(
                'empleado_ids',
                data.empleado_ids.filter((id) => !idsVisibles.includes(id))
            );
        } else {
            const union = Array.from(new Set([...data.empleado_ids, ...idsVisibles]));
            setData('empleado_ids', union);
        }
    };

    const abrirNuevo = () => {
        setEditandoId(null);
        reset();
        setData({
            empleado_ids: [],
            empleado_id: '',
            evaluador: auth?.user?.name || '',
            fecha_evaluacion: hoy,
            puntos: Array(10).fill(''),
        });
        setVistaFormulario(true);
    };

    const abrirEditar = (ev) => {
        setEditandoId(ev.id);
        const puntosCompletos = Array(10)
            .fill('')
            .map((_, idx) => (ev.puntos && ev.puntos[idx]) || '');

        setData({
            empleado_ids: [ev.empleado_id],
            empleado_id: ev.empleado_id,
            evaluador: ev.evaluador || '',
            fecha_evaluacion: ev.fecha_evaluacion || hoy,
            puntos: puntosCompletos,
        });
        setVistaFormulario(true);
    };

    const cerrarFormulario = () => {
        setVistaFormulario(false);
        setEditandoId(null);
        reset();
    };

    const actualizarPunto = (index, valor) => {
        const copia = [...data.puntos];
        copia[index] = valor;
        setData('puntos', copia);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            put(route('rh.evaluaciones.update', editandoId), {
                onSuccess: () => cerrarFormulario(),
            });
        } else {
            post(route('rh.evaluaciones.store'), {
                onSuccess: () => cerrarFormulario(),
            });
        }
    };

    const handleSubirArchivo = (e) => {
        e.preventDefault();
        if (!modalSubirEval || !archivoFirmado) return;

        setSubiendoArchivo(true);
        router.post(
            route('rh.evaluaciones.subir', modalSubirEval.id),
            { archivo_firmado: archivoFirmado },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => setSubiendoArchivo(false),
                onSuccess: () => {
                    setModalSubirEval(null);
                    setArchivoFirmado(null);
                },
            }
        );
    };

    const empleadoEditandoObj = useMemo(
        () => empleados.find((e) => Number(e.id) === Number(data.empleado_id)),
        [empleados, data.empleado_id]
    );

    const inputClass =
        'mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]';
    const labelClass = 'block text-xs font-bold text-slate-700 uppercase';
    const sectionHeaderClass =
        'bg-[#0277bd] text-white px-4 py-2.5 rounded-t-xl font-bold text-xs tracking-wider uppercase flex items-center justify-between';

    return (
        <div className="space-y-6">
            {/* BARRA DE ACCIÓN DE EVALUACIÓN */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-sky-200 shadow-sm">
                <div>
                    <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                        <ClipboardCheck className="w-5 h-5 text-[#0277bd]" />
                        Evaluación de Empleados
                    </h3>
                    <p className="text-xs text-gray-500">
                        Evalúa a uno o varios empleados en bloque, genera su formato PDF y sube la evaluación firmada.
                    </p>
                </div>

                {!vistaFormulario ? (
                    <button
                        type="button"
                        onClick={abrirNuevo}
                        className="inline-flex items-center gap-2 bg-[#f59e0b] text-white px-4 py-2 rounded-lg text-xs font-bold uppercase hover:bg-[#d97706] shadow-xs transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Nueva Evaluación
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={cerrarFormulario}
                        className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-xs font-bold uppercase hover:bg-[#01579b] transition-colors"
                    >
                        <X className="w-4 h-4" />
                        Regresar al Listado
                    </button>
                )}
            </div>

            {vistaFormulario ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* DATOS GENERALES Y SELECCIÓN MÚLTIPLE DE EMPLEADOS */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Selección de Empleados */}
                        <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                            <div className={sectionHeaderClass}>
                                <span className="flex items-center gap-2">
                                    <Users className="w-4 h-4" />
                                    {editandoId
                                        ? 'Empleado Evaluado'
                                        : `Seleccionar Empleados (${data.empleado_ids.length} seleccionados)`}
                                </span>
                                {!editandoId && (
                                    <button
                                        type="button"
                                        onClick={seleccionarTodosFiltrados}
                                        className="text-[11px] bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded"
                                    >
                                        Marcar / Desmarcar visibles
                                    </button>
                                )}
                            </div>

                            <div className="p-5 bg-sky-50/40 space-y-3">
                                {editandoId ? (
                                    <>
                                        <div>
                                            <label className={labelClass}>Nombre del Empleado *</label>
                                            <select
                                                value={data.empleado_id}
                                                onChange={(e) => setData('empleado_id', e.target.value)}
                                                className={inputClass}
                                            >
                                                <option value="">Seleccione</option>
                                                {empleados.map((emp) => (
                                                    <option key={emp.id} value={emp.id}>
                                                        {nombreEmpleado(emp)}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className={labelClass}>Área</label>
                                                <input
                                                    type="text"
                                                    readOnly
                                                    value={empleadoEditandoObj?.area?.nombre || '-'}
                                                    className={`${inputClass} bg-gray-100 text-gray-600`}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Puesto</label>
                                                <input
                                                    type="text"
                                                    readOnly
                                                    value={empleadoEditandoObj?.puesto?.nombre || '-'}
                                                    className={`${inputClass} bg-gray-100 text-gray-600`}
                                                />
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div>
                                            <label className={labelClass}>Filtrar empleados por Área</label>
                                            <select
                                                value={filtroAreaEmpleado}
                                                onChange={(e) => setFiltroAreaEmpleado(e.target.value)}
                                                className={inputClass}
                                            >
                                                <option value="">Todas las áreas</option>
                                                {areasUnicas.map((area) => (
                                                    <option key={area} value={area}>
                                                        {area}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="max-h-56 overflow-y-auto bg-white border border-sky-200 rounded-lg divide-y divide-gray-100">
                                            {empleadosFiltrados.map((emp) => {
                                                const marcado = data.empleado_ids.includes(emp.id);
                                                return (
                                                    <label
                                                        key={emp.id}
                                                        className={`flex items-center justify-between px-3 py-2 cursor-pointer text-xs transition-colors ${
                                                            marcado ? 'bg-sky-50' : 'hover:bg-gray-50'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-2.5">
                                                            <input
                                                                type="checkbox"
                                                                checked={marcado}
                                                                onChange={() =>
                                                                    toggleEmpleadoSeleccion(emp.id)
                                                                }
                                                                className="rounded text-[#0277bd] focus:ring-[#0277bd]"
                                                            />
                                                            <span className="font-bold text-gray-800">
                                                                {nombreEmpleado(emp)}
                                                            </span>
                                                        </div>
                                                        <span className="text-[11px] text-gray-500">
                                                            {emp.area?.nombre || 'Sin área'} •{' '}
                                                            {emp.puesto?.nombre || 'Sin puesto'}
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                        {errors.empleado_ids && (
                                            <p className="text-red-500 text-xs">{errors.empleado_ids}</p>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Evaluador y Fecha de Evaluación */}
                        <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                            <div className={sectionHeaderClass}>
                                <span className="flex items-center gap-2">
                                    <ClipboardCheck className="w-4 h-4" /> Datos de la Evaluación
                                </span>
                            </div>

                            <div className="p-5 bg-sky-50/40 space-y-4">
                                <div>
                                    <label className={labelClass}>Evaluador *</label>
                                    <input
                                        type="text"
                                        placeholder="Nombre del Evaluador"
                                        value={data.evaluador}
                                        onChange={(e) => setData('evaluador', e.target.value)}
                                        className={inputClass}
                                    />
                                    {errors.evaluador && (
                                        <p className="text-red-500 text-xs mt-1">{errors.evaluador}</p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Fecha de Evaluación *</label>
                                    <input
                                        type="date"
                                        value={data.fecha_evaluacion}
                                        onChange={(e) => setData('fecha_evaluacion', e.target.value)}
                                        className={inputClass}
                                    />
                                    {errors.fecha_evaluacion && (
                                        <p className="text-red-500 text-xs mt-1">{errors.fecha_evaluacion}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* DESCRIPCIÓN PUNTOS A EVALUAR (PUNTO #1 AL PUNTO #10) */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <ListChecks className="w-4 h-4" /> Descripción Puntos a Evaluar (#1 al #10)
                            </span>
                        </div>

                        <div className="p-5 bg-sky-50/40 grid grid-cols-1 md:grid-cols-2 gap-4">
                            {data.puntos.map((punto, idx) => (
                                <div key={idx}>
                                    <label className={labelClass}>Punto #{idx + 1}</label>
                                    <textarea
                                        rows={2}
                                        placeholder={`Descripción del punto #${idx + 1}`}
                                        value={punto}
                                        onChange={(e) => actualizarPunto(idx, e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* BOTONES GUARDAR / REGRESAR */}
                    <div className="flex justify-end gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <button
                            type="button"
                            onClick={cerrarFormulario}
                            className="px-5 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                        >
                            Regresar / Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-6 py-2.5 text-sm font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50 shadow-xs"
                        >
                            {editandoId
                                ? 'Actualizar Evaluación'
                                : `Guardar Evaluación (${data.empleado_ids.length})`}
                        </button>
                    </div>
                </form>
            ) : (
                /* ================= TABLA DE EVALUACIONES DE EMPLEADOS ================= */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Evaluaciones Registradas ({filtrados.length})
                        </h3>

                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar empleado, área, puesto o evaluador..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-[#0277bd] text-white">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Área</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Nombre de Empleado</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Puesto</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Evaluador</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold uppercase">Fecha Evaluación</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold uppercase">Formato PDF</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold uppercase">Eval. Firmada</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginados.length > 0 ? (
                                    paginados.map((ev) => (
                                        <tr key={ev.id} className="hover:bg-sky-50/50">
                                            <td className="px-4 py-3 whitespace-nowrap text-xs font-semibold text-gray-700">
                                                {ev.areaNombre}
                                            </td>
                                            <td className="px-4 py-3 text-sm font-bold text-[#0277bd]">
                                                {ev.empleadoNombre}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                {ev.puestoNombre}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-medium text-gray-700">
                                                {ev.evaluador}
                                            </td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap text-xs text-gray-600">
                                                {ev.fecha_evaluacion}
                                            </td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap">
                                                <a
                                                    href={route('rh.evaluaciones.pdf', ev.id)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0277bd] bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors"
                                                >
                                                    <FileText className="w-3.5 h-3.5" /> PDF
                                                </a>
                                            </td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1.5">
                                                    {ev.archivo_firmado_path && (
                                                        <a
                                                            href={`/storage/${ev.archivo_firmado_path}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
                                                            title="Ver evaluación firmada subida"
                                                        >
                                                            <CheckCircle2 className="w-3.5 h-3.5" /> Ver
                                                        </a>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setModalSubirEval(ev);
                                                            setArchivoFirmado(null);
                                                        }}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100"
                                                    >
                                                        <Upload className="w-3.5 h-3.5" />
                                                        {ev.archivo_firmado_path ? 'Reemplazar' : 'Subir'}
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                                                <button
                                                    onClick={() => abrirEditar(ev)}
                                                    className="p-1.5 text-[#0277bd] hover:bg-sky-50 rounded-lg"
                                                    title="Editar"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm(
                                                            `¿Eliminar la evaluación de "${ev.empleadoNombre}"?`
                                                        ) && destroy(route('rh.evaluaciones.destroy', ev.id))
                                                    }
                                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="px-4 py-8 text-center text-sm text-gray-400">
                                            No hay evaluaciones registradas aún.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <TablePaginationFooter
                        totalFiltrados={filtrados.length}
                        indiceInicio={indiceInicio}
                        porPagina={porPagina}
                        paginaActual={paginaActual}
                        totalPaginas={totalPaginas}
                        setPaginaActual={setPaginaActual}
                    />
                </div>
            )}

            {/* MODAL PARA SUBIR EVALUACIÓN FIRMADA POSTERIOR AL REGISTRO */}
            {modalSubirEval && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
                            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                <Upload className="w-5 h-5 text-[#0277bd]" />
                                Subir Evaluación Firmada
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalSubirEval(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubirArchivo} className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-500 mb-3">
                                    Empleado:{' '}
                                    <strong className="text-gray-800">{modalSubirEval.empleadoNombre}</strong>
                                    <br />
                                    Fecha: <strong>{modalSubirEval.fecha_evaluacion}</strong>
                                </p>
                                <label className={labelClass}>Archivo Escaneado (PDF o Imagen) *</label>
                                <input
                                    type="file"
                                    required
                                    accept="application/pdf,image/*"
                                    onChange={(e) => setArchivoFirmado(e.target.files[0])}
                                    className="mt-1 block w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-100 file:text-[#0277bd] hover:file:bg-sky-200"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalSubirEval(null)}
                                    className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={subiendoArchivo}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50"
                                >
                                    <Upload className="w-3.5 h-3.5" />
                                    {subiendoArchivo ? 'Subiendo...' : 'Guardar Archivo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}