import React, { useState, useMemo } from 'react';
import { useForm, router } from '@inertiajs/react';
import {
    Award,
    Plus,
    Pencil,
    Trash2,
    X,
    CheckCircle2,
    XCircle,
    Clock,
    Target,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

export default function TabIncentivo({ incentivos = [], empleados = [] }) {
    const [vistaFormulario, setVistaFormulario] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [filtroEstatus, setFiltroEstatus] = useState('todos');

    const hoy = new Date().toISOString().slice(0, 10);

    const incentivosPlanos = useMemo(() => {
        const base =
            filtroEstatus === 'todos'
                ? incentivos
                : incentivos.filter((inc) => inc.estatus_objetivo === filtroEstatus);

        return base.map((inc) => ({
            ...inc,
            empleadoNombre: inc.empleado?.nombre || '-',
        }));
    }, [incentivos, filtroEstatus]);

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
        incentivosPlanos,
        ['empleadoNombre', 'incentivo', 'motivo', 'meta', 'logro'],
        15
    );

    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm({
        empleado_id: '',
        incentivo: '',
        motivo: '',
        logro: '',
        meta: '',
        fecha_inicio: hoy,
        fecha_fin: hoy,
        estatus_objetivo: 'pendiente',
    });

    const abrirNuevo = () => {
        setEditandoId(null);
        reset();
        setData({
            empleado_id: '',
            incentivo: '',
            motivo: '',
            logro: '',
            meta: '',
            fecha_inicio: hoy,
            fecha_fin: hoy,
            estatus_objetivo: 'pendiente',
        });
        setVistaFormulario(true);
    };

    const abrirEditar = (inc) => {
        setEditandoId(inc.id);
        setData({
            empleado_id: inc.empleado_id || '',
            incentivo: inc.incentivo || '',
            motivo: inc.motivo || '',
            logro: inc.logro || '',
            meta: inc.meta || '',
            fecha_inicio: inc.fecha_inicio || hoy,
            fecha_fin: inc.fecha_fin || hoy,
            estatus_objetivo: inc.estatus_objetivo || 'pendiente',
        });
        setVistaFormulario(true);
    };

    const cerrarFormulario = () => {
        setVistaFormulario(false);
        setEditandoId(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            put(route('rh.incentivos.update', editandoId), {
                onSuccess: () => cerrarFormulario(),
            });
        } else {
            post(route('rh.incentivos.store'), {
                onSuccess: () => cerrarFormulario(),
            });
        }
    };

    const marcarObjetivo = (id, nuevoEstatus) => {
        router.patch(
            route('rh.incentivos.estatus', id),
            { estatus_objetivo: nuevoEstatus },
            { preserveScroll: true }
        );
    };

    const inputClass =
        'mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]';
    const labelClass = 'block text-xs font-bold text-slate-700 uppercase';
    const sectionHeaderClass =
        'bg-[#0277bd] text-white px-4 py-2.5 rounded-t-xl font-bold text-xs tracking-wider uppercase flex items-center gap-2';

    return (
        <div className="space-y-6">
            {/* BARRA SUPERIOR DE ACCIÓN Y FILTROS DE ESTATUS */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-sky-200 shadow-sm">
                <div>
                    <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                        <Award className="w-5 h-5 text-[#0277bd]" />
                        Incentivos y Metas de Empleados
                    </h3>
                    <p className="text-xs text-gray-500">
                        Asigna recompensas por metas y marca si el empleado cumplió o no el objetivo en el periodo.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {!vistaFormulario && (
                        <div className="flex flex-wrap gap-1.5 mr-2">
                            {[
                                { key: 'todos', label: `Todos (${incentivos.length})` },
                                { key: 'pendiente', label: 'Pendientes' },
                                { key: 'logrado', label: 'Llegó al Objetivo' },
                                { key: 'no_logrado', label: 'No Llegó' },
                            ].map((f) => (
                                <button
                                    key={f.key}
                                    type="button"
                                    onClick={() => setFiltroEstatus(f.key)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                        filtroEstatus === f.key
                                            ? 'bg-[#0277bd] text-white'
                                            : 'bg-sky-50 text-[#0277bd] hover:bg-sky-100'
                                    }`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    )}

                    {!vistaFormulario ? (
                        <button
                            type="button"
                            onClick={abrirNuevo}
                            className="inline-flex items-center gap-2 bg-[#f59e0b] text-white px-4 py-2 rounded-lg text-xs font-bold uppercase hover:bg-[#d97706] shadow-xs transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Registrar Incentivo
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
            </div>

            {vistaFormulario ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <Target className="w-4 h-4" />
                            {editandoId ? 'Editar Incentivo' : 'Registrar Incentivo'}
                        </div>

                        <div className="p-6 bg-sky-50/40 grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Nombre del Empleado */}
                            <div>
                                <label className={labelClass}>Nombre del Empleado *</label>
                                <select
                                    value={data.empleado_id}
                                    onChange={(e) => setData('empleado_id', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Seleccione un empleado</option>
                                    {empleados.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.nombre}
                                        </option>
                                    ))}
                                </select>
                                {errors.empleado_id && (
                                    <p className="text-red-500 text-xs mt-1">{errors.empleado_id}</p>
                                )}
                            </div>

                            {/* Incentivo */}
                            <div>
                                <label className={labelClass}>Incentivo / Recompensa *</label>
                                <input
                                    type="text"
                                    placeholder="Ej: Bono $2,500 MXN, Día libre, Comisión extra..."
                                    value={data.incentivo}
                                    onChange={(e) => setData('incentivo', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.incentivo && (
                                    <p className="text-red-500 text-xs mt-1">{errors.incentivo}</p>
                                )}
                            </div>

                            {/* Motivo */}
                            <div className="md:col-span-2">
                                <label className={labelClass}>Motivo</label>
                                <input
                                    type="text"
                                    placeholder="Motivo del incentivo"
                                    value={data.motivo}
                                    onChange={(e) => setData('motivo', e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            {/* Logro */}
                            <div>
                                <label className={labelClass}>Logro</label>
                                <textarea
                                    rows={2}
                                    placeholder="Descripción del logro esperado o alcanzado"
                                    value={data.logro}
                                    onChange={(e) => setData('logro', e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            {/* Meta */}
                            <div>
                                <label className={labelClass}>Meta</label>
                                <textarea
                                    rows={2}
                                    placeholder="Meta numérica o cualitativa a cumplir"
                                    value={data.meta}
                                    onChange={(e) => setData('meta', e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            {/* Fecha De / Fecha A */}
                            <div>
                                <label className={labelClass}>Fecha De *</label>
                                <input
                                    type="date"
                                    value={data.fecha_inicio}
                                    onChange={(e) => setData('fecha_inicio', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.fecha_inicio && (
                                    <p className="text-red-500 text-xs mt-1">{errors.fecha_inicio}</p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>A (Fecha Límite) *</label>
                                <input
                                    type="date"
                                    value={data.fecha_fin}
                                    onChange={(e) => setData('fecha_fin', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.fecha_fin && (
                                    <p className="text-red-500 text-xs mt-1">{errors.fecha_fin}</p>
                                )}
                            </div>

                            {/* Estatus inicial (al editar o registrar) */}
                            {editandoId && (
                                <div>
                                    <label className={labelClass}>Resultado del Objetivo</label>
                                    <select
                                        value={data.estatus_objetivo}
                                        onChange={(e) => setData('estatus_objetivo', e.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="pendiente">Pendiente de evaluar</option>
                                        <option value="logrado">Sí llegó al objetivo</option>
                                        <option value="no_logrado">No llegó al objetivo</option>
                                    </select>
                                </div>
                            )}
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
                            {editandoId ? 'Actualizar Incentivo' : 'Guardar Incentivo'}
                        </button>
                    </div>
                </form>
            ) : (
                /* ================= TABLA DE INCENTIVOS CON VALIDACIÓN DE OBJETIVO ================= */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Incentivos Registrados ({filtrados.length})
                        </h3>

                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar empleado, incentivo, motivo o meta..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-[#0277bd] text-white">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Empleado</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Incentivo / Motivo</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Meta / Logro</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold uppercase">Periodo</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold uppercase">¿Llegó al Objetivo?</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginados.length > 0 ? (
                                    paginados.map((inc) => (
                                        <tr key={inc.id} className="hover:bg-sky-50/50">
                                            <td className="px-4 py-3 text-sm font-bold text-[#0277bd]">
                                                {inc.empleadoNombre}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-bold text-gray-900">
                                                    {inc.incentivo}
                                                </div>
                                                {inc.motivo && (
                                                    <div className="text-xs text-gray-500">{inc.motivo}</div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600 max-w-xs">
                                                {inc.meta && (
                                                    <div>
                                                        <strong className="text-gray-700">Meta:</strong> {inc.meta}
                                                    </div>
                                                )}
                                                {inc.logro && (
                                                    <div className="text-gray-500 mt-0.5">
                                                        <strong className="text-gray-700">Logro:</strong> {inc.logro}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap text-xs text-gray-600">
                                                <div>{inc.fecha_inicio}</div>
                                                <div className="text-gray-400">al {inc.fecha_fin}</div>
                                            </td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => marcarObjetivo(inc.id, 'logrado')}
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                                                            inc.estatus_objetivo === 'logrado'
                                                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                                                : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                                                        }`}
                                                        title="Marcar que SÍ llegó al objetivo"
                                                    >
                                                        <CheckCircle2 className="w-3.5 h-3.5" /> Sí llegó
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => marcarObjetivo(inc.id, 'no_logrado')}
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                                                            inc.estatus_objetivo === 'no_logrado'
                                                                ? 'bg-red-600 text-white border-red-600 shadow-xs'
                                                                : 'bg-white text-red-700 border-red-200 hover:bg-red-50'
                                                        }`}
                                                        title="Marcar que NO llegó al objetivo"
                                                    >
                                                        <XCircle className="w-3.5 h-3.5" /> No llegó
                                                    </button>

                                                    {inc.estatus_objetivo !== 'pendiente' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => marcarObjetivo(inc.id, 'pendiente')}
                                                            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg"
                                                            title="Regresar a Pendiente"
                                                        >
                                                            <Clock className="w-3.5 h-3.5" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                                                <button
                                                    onClick={() => abrirEditar(inc)}
                                                    className="p-1.5 text-[#0277bd] hover:bg-sky-50 rounded-lg"
                                                    title="Editar"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm(
                                                            `¿Eliminar el incentivo "${inc.incentivo}" de ${inc.empleadoNombre}?`
                                                        ) && destroy(route('rh.incentivos.destroy', inc.id))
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
                                        <td colSpan="6" className="px-4 py-8 text-center text-sm text-gray-400">
                                            No hay incentivos registrados aún.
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
        </div>
    );
}