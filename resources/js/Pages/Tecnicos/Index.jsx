import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import {
    HardHat,
    Plus,
    Pencil,
    Trash2,
    X,
    CheckCircle2,
    XCircle,
    Clock,
    Users,
    Calendar,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const badgePago = (estatus) => {
    const mapa = {
        Aprobado: 'bg-emerald-100 text-emerald-800',
        Cancelado: 'bg-red-100 text-red-800',
        Pendiente: 'bg-amber-100 text-amber-800',
    };
    return mapa[estatus] || 'bg-gray-100 text-gray-700';
};

export default function Index({
    categorias = [],
    asignaciones = [],
    usuarios = [],
    eventosDisponibles = [],
}) {
    const [tab, setTab] = useState('revisiones'); // 'categorias' | 'asignaciones' | 'revisiones'

    const [modalCat, setModalCat] = useState(false);
    const [editCat, setEditCat] = useState(null);

    const [modalAsig, setModalAsig] = useState(false);
    const [editAsig, setEditAsig] = useState(null);

    const formCat = useForm({
        nombre: '',
        comision: '',
        activo: true,
    });

    const formAsig = useForm({
        contrato: '',
        evento: '',
        fecha_inicio: new Date().toISOString().split('T')[0],
        fecha_fin: new Date().toISOString().split('T')[0],
        hora_inicio: '09:00',
        hora_fin: '18:00',
        user_id: '',
        tecnico_categoria_id: '',
        actividad: '',
        comision: '',
        revisor_ids: [],
    });

    const asigProcesadas = useMemo(
        () =>
            asignaciones.map((a) => ({
                ...a,
                tecnicoNombre: a.tecnico?.name || 'Sin asignar',
                categoriaNombre: a.categoria?.nombre || '-',
            })),
        [asignaciones]
    );

    const pagCat = useClientPagination(categorias, ['nombre'], 15);
    const pagAsig = useClientPagination(
        asigProcesadas,
        ['contrato', 'evento', 'tecnicoNombre', 'actividad', 'categoriaNombre', 'estatus_pago'],
        15
    );

    // --- Handlers Categoría ---
    const abrirNuevaCat = () => {
        setEditCat(null);
        formCat.clearErrors();
        formCat.setData({ nombre: '', comision: '', activo: true });
        setModalCat(true);
    };

    const abrirEditarCat = (c) => {
        setEditCat(c);
        formCat.clearErrors();
        formCat.setData({
            nombre: c.nombre || '',
            comision: c.comision ?? '',
            activo: Boolean(c.activo),
        });
        setModalCat(true);
    };

    const guardarCat = (e) => {
        e.preventDefault();
        if (editCat) {
            formCat.put(route('tecnicos.categorias.update', editCat.id), {
                onSuccess: () => setModalCat(false),
            });
        } else {
            formCat.post(route('tecnicos.categorias.store'), {
                onSuccess: () => setModalCat(false),
            });
        }
    };

    // --- Handlers Asignación ---
    const abrirNuevaAsig = () => {
        const hoy = new Date().toISOString().split('T')[0];
        setEditAsig(null);
        formAsig.clearErrors();
        formAsig.setData({
            contrato: '',
            evento: '',
            fecha_inicio: hoy,
            fecha_fin: hoy,
            hora_inicio: '09:00',
            hora_fin: '18:00',
            user_id: '',
            tecnico_categoria_id: '',
            actividad: '',
            comision: '',
            revisor_ids: [],
        });
        setModalAsig(true);
    };

    const abrirEditarAsig = (a) => {
        setEditAsig(a);
        formAsig.clearErrors();
        formAsig.setData({
            contrato: a.contrato || '',
            evento: a.evento || '',
            fecha_inicio: a.fecha_inicio ? String(a.fecha_inicio).slice(0, 10) : '',
            fecha_fin: a.fecha_fin ? String(a.fecha_fin).slice(0, 10) : '',
            hora_inicio: a.hora_inicio ? String(a.hora_inicio).slice(0, 5) : '09:00',
            hora_fin: a.hora_fin ? String(a.hora_fin).slice(0, 5) : '18:00',
            user_id: a.user_id || '',
            tecnico_categoria_id: a.tecnico_categoria_id || '',
            actividad: a.actividad || '',
            comision: a.comision ?? '',
            revisor_ids: (a.revisiones || []).map((r) => r.user_id),
        });
        setModalAsig(true);
    };

    const toggleRevisor = (uid) => {
        const existe = formAsig.data.revisor_ids.includes(uid);
        formAsig.setData(
            'revisor_ids',
            existe
                ? formAsig.data.revisor_ids.filter((id) => id !== uid)
                : [...formAsig.data.revisor_ids, uid]
        );
    };

    const seleccionarCategoriaEnAsig = (catId) => {
        const cat = categorias.find((c) => Number(c.id) === Number(catId));
        formAsig.setData((prev) => ({
            ...prev,
            tecnico_categoria_id: catId,
            comision: cat ? cat.comision : prev.comision,
        }));
    };

    const seleccionarEventoRapido = (rentaId) => {
        const ev = eventosDisponibles.find((e) => Number(e.id) === Number(rentaId));
        if (!ev) return;
        formAsig.setData((prev) => ({
            ...prev,
            contrato: ev.folio || prev.contrato,
            evento: ev.evento || prev.evento,
            fecha_inicio: ev.fecha_inicio ? String(ev.fecha_inicio).slice(0, 10) : prev.fecha_inicio,
            fecha_fin: ev.fecha_fin ? String(ev.fecha_fin).slice(0, 10) : prev.fecha_fin,
        }));
    };

    const guardarAsig = (e) => {
        e.preventDefault();
        if (editAsig) {
            formAsig.put(route('tecnicos.asignaciones.update', editAsig.id), {
                onSuccess: () => setModalAsig(false),
            });
        } else {
            formAsig.post(route('tecnicos.asignaciones.store'), {
                onSuccess: () => setModalAsig(false),
            });
        }
    };

    const cambiarEstatusRevision = (revisionId, nuevoEstatus) => {
        router.put(
            route('tecnicos.revisiones.resolver', revisionId),
            { estatus: nuevoEstatus },
            { preserveScroll: true }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <HardHat className="w-6 h-6 text-[#0277bd]" />
                        Módulo de Técnicos
                    </h2>
                    {tab !== 'revisiones' && (
                        <button
                            type="button"
                            onClick={tab === 'categorias' ? abrirNuevaCat : abrirNuevaAsig}
                            className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors shrink-0"
                        >
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline">
                                {tab === 'categorias' ? 'Nueva Categoría' : 'Asignar Evento'}
                            </span>
                            <span className="sm:hidden">Nuevo</span>
                        </button>
                    )}
                </div>
            }
        >
            <Head title="Técnicos" />

            {/* PESTAÑAS */}
            <div className="flex flex-wrap gap-2 mb-4 border-b border-gray-200">
                <button
                    onClick={() => setTab('categorias')}
                    className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                        tab === 'categorias'
                            ? 'border-[#0277bd] text-[#0277bd]'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Categoría de Técnicos ({categorias.length})
                </button>
                <button
                    onClick={() => setTab('asignaciones')}
                    className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                        tab === 'asignaciones'
                            ? 'border-[#0277bd] text-[#0277bd]'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Asignación de Eventos ({asignaciones.length})
                </button>
                <button
                    onClick={() => setTab('revisiones')}
                    className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                        tab === 'revisiones'
                            ? 'border-[#0277bd] text-[#0277bd]'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Revisión de Técnicos ({asignaciones.length})
                </button>
            </div>

            {/* TAB 1: CATEGORÍA DE TÉCNICOS */}
            {tab === 'categorias' && (
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Categorías ({pagCat.filtrados.length})
                        </h3>
                        <TableToolbar
                            busqueda={pagCat.busqueda}
                            setBusqueda={pagCat.setBusqueda}
                            porPagina={pagCat.porPagina}
                            setPorPagina={pagCat.setPorPagina}
                            placeholder="Buscar categoría..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Categoría Técnico</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Comisión</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Estatus</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {pagCat.paginados.length > 0 ? (
                                    pagCat.paginados.map((c) => (
                                        <tr key={c.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-sm font-semibold text-gray-900">{c.nombre}</td>
                                            <td className="px-4 py-3 text-right text-sm font-bold text-emerald-700">
                                                ${Number(c.comision).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${c.activo ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>
                                                    {c.activo ? 'Activa' : 'Inactiva'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right space-x-1">
                                                <button onClick={() => abrirEditarCat(c)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg">
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm(`¿Eliminar "${c.nombre}"?`) &&
                                                        router.delete(route('tecnicos.categorias.destroy', c.id))
                                                    }
                                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="px-4 py-8 text-center text-sm text-gray-400">
                                            No hay categorías registradas.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <TablePaginationFooter
                        totalFiltrados={pagCat.filtrados.length}
                        indiceInicio={pagCat.indiceInicio}
                        porPagina={pagCat.porPagina}
                        paginaActual={pagCat.paginaActual}
                        totalPaginas={pagCat.totalPaginas}
                        setPaginaActual={pagCat.setPaginaActual}
                    />
                </div>
            )}

            {/* TAB 2: ASIGNACIÓN DE EVENTOS */}
            {tab === 'asignaciones' && (
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Eventos Asignados ({pagAsig.filtrados.length})
                        </h3>
                        <TableToolbar
                            busqueda={pagAsig.busqueda}
                            setBusqueda={pagAsig.setBusqueda}
                            porPagina={pagAsig.porPagina}
                            setPorPagina={pagAsig.setPorPagina}
                            placeholder="Buscar evento, contrato, técnico..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Evento / Fecha</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Técnico</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Actividad / Categoría</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Comisión</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Revisores</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {pagAsig.paginados.length > 0 ? (
                                    pagAsig.paginados.map((a) => (
                                        <tr key={a.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                                                    {a.evento}
                                                    {a.estatus_pago !== 'Cancelado' && a.fecha_inicio && (
                                                        <Calendar className="w-3.5 h-3.5 text-emerald-600" title="Sincronizado en calendario" />
                                                    )}
                                                </div>
                                                {a.contrato && <div className="text-xs font-mono text-gray-500">{a.contrato}</div>}
                                                {a.fecha_inicio && (
                                                    <div className="text-[11px] text-emerald-700">
                                                        {String(a.fecha_inicio).slice(0, 10)}
                                                        {a.hora_inicio ? ` · ${String(a.hora_inicio).slice(0, 5)}` : ''}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-800">{a.tecnicoNombre}</td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm text-gray-700">{a.actividad || '-'}</div>
                                                <div className="text-xs text-[#0277bd] font-semibold">{a.categoriaNombre}</div>
                                            </td>
                                            <td className="px-4 py-3 text-right text-sm font-bold text-emerald-700 whitespace-nowrap">
                                                ${Number(a.comision).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-4 py-3 text-center text-xs text-gray-600">
                                                {(a.revisiones || []).length > 0
                                                    ? `${a.revisiones.length} asignado(s)`
                                                    : 'Sin revisores'}
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                <button onClick={() => abrirEditarAsig(a)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg">
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm(`¿Eliminar la asignación de "${a.evento}" y su evento del calendario?`) &&
                                                        router.delete(route('tecnicos.asignaciones.destroy', a.id))
                                                    }
                                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-8 text-center text-sm text-gray-400">
                                            No hay eventos asignados.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <TablePaginationFooter
                        totalFiltrados={pagAsig.filtrados.length}
                        indiceInicio={pagAsig.indiceInicio}
                        porPagina={pagAsig.porPagina}
                        paginaActual={pagAsig.paginaActual}
                        totalPaginas={pagAsig.totalPaginas}
                        setPaginaActual={pagAsig.setPaginaActual}
                    />
                </div>
            )}

            {/* TAB 3: REVISIÓN DE TÉCNICOS */}
            {tab === 'revisiones' && (
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Revisión y Aprobación de Pago ({pagAsig.filtrados.length})
                        </h3>
                        <TableToolbar
                            busqueda={pagAsig.busqueda}
                            setBusqueda={pagAsig.setBusqueda}
                            porPagina={pagAsig.porPagina}
                            setPorPagina={pagAsig.setPorPagina}
                            placeholder="Buscar contrato, evento, técnico..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Contrato / Evento</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Técnico / Actividad</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Comisión</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Validaciones de Revisores</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Estatus Pago</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {pagAsig.paginados.length > 0 ? (
                                    pagAsig.paginados.map((a) => (
                                        <tr key={a.id} className="hover:bg-gray-50 align-top">
                                            <td className="px-4 py-3">
                                                <div className="text-xs font-mono font-bold text-[#0277bd]">{a.contrato || 'S/C'}</div>
                                                <div className="text-sm font-semibold text-gray-900">{a.evento}</div>
                                                {a.fecha_inicio && (
                                                    <div className="text-[11px] text-gray-500">{String(a.fecha_inicio).slice(0, 10)}</div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-medium text-gray-900">{a.tecnicoNombre}</div>
                                                <div className="text-xs text-gray-500">{a.actividad || '-'}</div>
                                            </td>
                                            <td className="px-4 py-3 text-right text-sm font-bold text-emerald-700 whitespace-nowrap">
                                                ${Number(a.comision).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-4 py-3">
                                                {(a.revisiones || []).length > 0 ? (
                                                    <div className="space-y-1.5">
                                                        {a.revisiones.map((rev) => (
                                                            <div
                                                                key={rev.id}
                                                                className="flex flex-wrap items-center justify-between gap-2 bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs"
                                                            >
                                                                <span className="font-semibold text-gray-800">
                                                                    {rev.revisor?.name || 'Usuario'}
                                                                </span>
                                                                <div className="flex items-center gap-1">
                                                                    <span className={`px-2 py-0.5 rounded-full font-semibold ${badgePago(rev.estatus)}`}>
                                                                        {rev.estatus}
                                                                    </span>
                                                                    <button
                                                                        onClick={() => cambiarEstatusRevision(rev.id, 'Aprobado')}
                                                                        title="Aprobar"
                                                                        className="p-1 text-emerald-600 hover:bg-emerald-100 rounded"
                                                                    >
                                                                        <CheckCircle2 className="w-4 h-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => cambiarEstatusRevision(rev.id, 'Cancelado')}
                                                                        title="Cancelar"
                                                                        className="p-1 text-red-600 hover:bg-red-100 rounded"
                                                                    >
                                                                        <XCircle className="w-4 h-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => cambiarEstatusRevision(rev.id, 'Pendiente')}
                                                                        title="Dejar Pendiente"
                                                                        className="p-1 text-amber-600 hover:bg-amber-100 rounded"
                                                                    >
                                                                        <Clock className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-gray-400">
                                                        Edita en Asignación de Eventos para agregar revisores.
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap">
                                                <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${badgePago(a.estatus_pago)}`}>
                                                    {a.estatus_pago === 'Aprobado'
                                                        ? 'Aprobado (Pagar)'
                                                        : a.estatus_pago === 'Cancelado'
                                                        ? 'Cancelado (No pagar)'
                                                        : 'Pendiente'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-400">
                                            No hay eventos por revisar.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <TablePaginationFooter
                        totalFiltrados={pagAsig.filtrados.length}
                        indiceInicio={pagAsig.indiceInicio}
                        porPagina={pagAsig.porPagina}
                        paginaActual={pagAsig.paginaActual}
                        totalPaginas={pagAsig.totalPaginas}
                        setPaginaActual={pagAsig.setPaginaActual}
                    />
                </div>
            )}

            {/* MODAL CATEGORÍA */}
            {modalCat && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">
                                {editCat ? 'Editar Categoría' : 'Agregar Categoría Técnicos'}
                            </h3>
                            <button onClick={() => setModalCat(false)} className="p-1 text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={guardarCat} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Categoría Técnico *</label>
                                <input
                                    type="text"
                                    value={formCat.data.nombre}
                                    onChange={(e) => formCat.setData('nombre', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {formCat.errors.nombre && <p className="text-red-500 text-xs mt-1">{formCat.errors.nombre}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Comisión ($) *</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formCat.data.comision}
                                    onChange={(e) => formCat.setData('comision', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {formCat.errors.comision && <p className="text-red-500 text-xs mt-1">{formCat.errors.comision}</p>}
                            </div>
                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formCat.data.activo}
                                    onChange={(e) => formCat.setData('activo', e.target.checked)}
                                    className="rounded border-gray-300 text-[#0277bd]"
                                />
                                Categoría activa
                            </label>

                            <div className="flex gap-2 pt-2">
                                <button type="button" onClick={() => setModalCat(false)} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm">
                                    Cancelar
                                </button>
                                <button type="submit" disabled={formCat.processing} className="flex-1 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b]">
                                    Guardar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL ASIGNACIÓN DE EVENTOS */}
            {modalAsig && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">
                                {editAsig ? 'Editar Asignación de Evento' : 'Asignación de Eventos'}
                            </h3>
                            <button onClick={() => setModalAsig(false)} className="p-1 text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={guardarAsig} className="space-y-4">
                            {eventosDisponibles.length > 0 && (
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Cargar desde Renta (Opcional)</label>
                                    <select
                                        defaultValue=""
                                        onChange={(e) => seleccionarEventoRapido(e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    >
                                        <option value="">-- Seleccione para autocompletar --</option>
                                        {eventosDisponibles.map((ev) => (
                                            <option key={ev.id} value={ev.id}>
                                                {ev.folio ? `[${ev.folio}] ` : ''}{ev.evento || `Renta #${ev.id}`}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Contrato / Folio</label>
                                    <input
                                        type="text"
                                        value={formAsig.data.contrato}
                                        onChange={(e) => formAsig.setData('contrato', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Evento *</label>
                                    <input
                                        type="text"
                                        value={formAsig.data.evento}
                                        onChange={(e) => formAsig.setData('evento', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                    {formAsig.errors.evento && <p className="text-red-500 text-xs mt-1">{formAsig.errors.evento}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Fecha Inicio *</label>
                                    <input
                                        type="date"
                                        value={formAsig.data.fecha_inicio}
                                        onChange={(e) => formAsig.setData('fecha_inicio', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                    {formAsig.errors.fecha_inicio && (
                                        <p className="text-red-500 text-xs mt-1">{formAsig.errors.fecha_inicio}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Fecha Fin</label>
                                    <input
                                        type="date"
                                        value={formAsig.data.fecha_fin}
                                        onChange={(e) => formAsig.setData('fecha_fin', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Hora Inicio</label>
                                    <input
                                        type="time"
                                        value={formAsig.data.hora_inicio}
                                        onChange={(e) => formAsig.setData('hora_inicio', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Hora Fin</label>
                                    <input
                                        type="time"
                                        value={formAsig.data.hora_fin}
                                        onChange={(e) => formAsig.setData('hora_fin', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Técnico *</label>
                                    <select
                                        value={formAsig.data.user_id}
                                        onChange={(e) => formAsig.setData('user_id', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    >
                                        <option value="">-- Seleccione --</option>
                                        {usuarios.map((u) => (
                                            <option key={u.id} value={u.id}>{u.name}</option>
                                        ))}
                                    </select>
                                    {formAsig.errors.user_id && <p className="text-red-500 text-xs mt-1">{formAsig.errors.user_id}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Categoría *</label>
                                    <select
                                        value={formAsig.data.tecnico_categoria_id}
                                        onChange={(e) => seleccionarCategoriaEnAsig(e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    >
                                        <option value="">-- Seleccione --</option>
                                        {categorias.filter((c) => c.activo).map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.nombre} (${Number(c.comision).toFixed(2)})
                                            </option>
                                        ))}
                                    </select>
                                    {formAsig.errors.tecnico_categoria_id && <p className="text-red-500 text-xs mt-1">{formAsig.errors.tecnico_categoria_id}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Actividad</label>
                                    <input
                                        type="text"
                                        placeholder="Ej: Montaje de audio, Operador video..."
                                        value={formAsig.data.actividad}
                                        onChange={(e) => formAsig.setData('actividad', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Comisión ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formAsig.data.comision}
                                        onChange={(e) => formAsig.setData('comision', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>

                            {/* SELECCIÓN DE REVISORES */}
                            <div className="bg-sky-50/60 border border-sky-200 rounded-lg p-3 space-y-2">
                                <label className="text-xs font-bold text-[#01579b] uppercase flex items-center gap-1.5">
                                    <Users className="w-4 h-4" /> Usuarios Revisores (Aprueban o cancelan el pago)
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5 max-h-40 overflow-y-auto pt-1">
                                    {usuarios.map((u) => (
                                        <label
                                            key={u.id}
                                            className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded border border-gray-200 text-xs cursor-pointer hover:bg-gray-50"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={formAsig.data.revisor_ids.includes(u.id)}
                                                onChange={() => toggleRevisor(u.id)}
                                                className="rounded border-gray-300 text-[#0277bd]"
                                            />
                                            <span className="truncate">{u.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button type="button" onClick={() => setModalAsig(false)} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm">
                                    Cancelar
                                </button>
                                <button type="submit" disabled={formAsig.processing} className="flex-1 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b]">
                                    Guardar Asignación
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}