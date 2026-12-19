import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { Wrench, Plus, Pencil, Trash2, X, Eye, Settings, Calendar, User } from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const ESTATUS_ORDEN = ['Pendiente', 'En Diagnóstico', 'En Reparación', 'Completado', 'Entregado'];
const ESTATUS_OVERHOLD = ['Pendiente', 'En Proceso', 'Completado'];

const badgeEstatus = (estatus) => {
    const mapa = {
        Pendiente: 'bg-amber-100 text-amber-800',
        'En Diagnóstico': 'bg-sky-100 text-sky-800',
        'En Reparación': 'bg-indigo-100 text-indigo-800',
        'En Proceso': 'bg-indigo-100 text-indigo-800',
        Completado: 'bg-emerald-100 text-emerald-800',
        Entregado: 'bg-gray-100 text-gray-800',
    };
    return mapa[estatus] || 'bg-gray-100 text-gray-700';
};

export default function Index({
    ordenes = [],
    overHolds = [],
    clientes = [],
    usuarios = [],
    articulos = [],
    esAdmin = false,
}) {
    const [tab, setTab] = useState('ordenes'); // 'ordenes' | 'overhold'

    // Estados de modales
    const [modalOrden, setModalOrden] = useState(false);
    const [editandoOrden, setEditandoOrden] = useState(null);
    const [modalEquipos, setModalEquipos] = useState(null);
    const [modalOverHold, setModalOverHold] = useState(false);
    const [editandoOverHold, setEditandoOverHold] = useState(null);

    const ordenesProcesadas = useMemo(
        () =>
            ordenes.map((o) => ({
                ...o,
                clienteNombre: o.cliente?.nombre || 'Sin cliente',
                asignadoNombre: o.usuario_asignado?.name || 'Sin asignar',
            })),
        [ordenes]
    );

    const overHoldsProcesados = useMemo(
        () =>
            overHolds.map((oh) => ({
                ...oh,
                encargadoNombre: oh.tecnico_encargado?.name || 'Sin asignar',
            })),
        [overHolds]
    );

    const pagOrdenes = useClientPagination(
        ordenesProcesadas,
        ['folio', 'clienteNombre', 'asignadoNombre', 'evento', 'estatus'],
        15
    );

    const pagOverHold = useClientPagination(
        overHoldsProcesados,
        ['equipo', 'encargadoNombre', 'tecnicos_asignados', 'estatus'],
        15
    );

    const formOrden = useForm({
        cliente_id: '',
        user_id: '',
        evento: '',
        fecha: new Date().toISOString().split('T')[0],
        hora_inicio: '09:00',
        estatus: 'Pendiente',
    });

    const formDetalle = useForm({
        articulo_id: '',
        equipo_texto: '',
        cantidad: 1,
        falla: '',
        diagnostico: '',
        refacciones: 0,
        mano_obra: 0,
    });

    const formOH = useForm({
        equipo: '',
        tecnico_encargado_id: '',
        fecha_actividad: new Date().toISOString().split('T')[0],
        tecnicos_asignados: '',
        observaciones: '',
        estatus: 'Pendiente',
    });

    // --- Handlers Órdenes ---
    const abrirNuevaOrden = () => {
        setEditandoOrden(null);
        formOrden.clearErrors();
        formOrden.setData({
            cliente_id: '',
            user_id: '',
            evento: '',
            fecha: new Date().toISOString().split('T')[0],
            hora_inicio: '09:00',
            estatus: 'Pendiente',
        });
        setModalOrden(true);
    };

    const abrirEditarOrden = (o) => {
        setEditandoOrden(o);
        formOrden.clearErrors();
        formOrden.setData({
            cliente_id: o.cliente_id || '',
            user_id: o.user_id || '',
            evento: o.evento || '',
            fecha: o.fecha || '',
            hora_inicio: o.hora_inicio ? String(o.hora_inicio).slice(0, 5) : '',
            estatus: o.estatus || 'Pendiente',
        });
        setModalOrden(true);
    };

    const guardarOrden = (e) => {
        e.preventDefault();
        if (editandoOrden) {
            formOrden.put(route('servicios.ordenes.update', editandoOrden.id), {
                onSuccess: () => setModalOrden(false),
            });
        } else {
            formOrden.post(route('servicios.ordenes.store'), {
                onSuccess: () => setModalOrden(false),
            });
        }
    };

    // --- Handlers Detalle ---
    const ordenActiva = modalEquipos
        ? ordenes.find((o) => o.id === modalEquipos.id) || modalEquipos
        : null;

    const agregarDetalle = (e) => {
        e.preventDefault();
        if (!ordenActiva) return;
        formDetalle.post(route('servicios.detalles.store', ordenActiva.id), {
            preserveScroll: true,
            onSuccess: () => {
                formDetalle.reset();
                formDetalle.setData('cantidad', 1);
            },
        });
    };

    // --- Handlers Over Hold ---
    const abrirNuevoOH = () => {
        setEditandoOverHold(null);
        formOH.clearErrors();
        formOH.setData({
            equipo: '',
            tecnico_encargado_id: '',
            fecha_actividad: new Date().toISOString().split('T')[0],
            tecnicos_asignados: '',
            observaciones: '',
            estatus: 'Pendiente',
        });
        setModalOverHold(true);
    };

    const abrirEditarOH = (oh) => {
        setEditandoOverHold(oh);
        formOH.clearErrors();
        formOH.setData({
            equipo: oh.equipo || '',
            tecnico_encargado_id: oh.tecnico_encargado_id || '',
            fecha_actividad: oh.fecha_actividad || '',
            tecnicos_asignados: oh.tecnicos_asignados || '',
            observaciones: oh.observaciones || '',
            estatus: oh.estatus || 'Pendiente',
        });
        setModalOverHold(true);
    };

    const guardarOH = (e) => {
        e.preventDefault();
        if (editandoOverHold) {
            formOH.put(route('servicios.overhold.update', editandoOverHold.id), {
                onSuccess: () => setModalOverHold(false),
            });
        } else {
            formOH.post(route('servicios.overhold.store'), {
                onSuccess: () => setModalOverHold(false),
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <Wrench className="w-6 h-6 text-[#0277bd]" />
                        Módulo de Servicios
                    </h2>

                    <button
                        type="button"
                        onClick={tab === 'ordenes' ? abrirNuevaOrden : abrirNuevoOH}
                        className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">
                            {tab === 'ordenes' ? 'Nueva Orden' : 'Nuevo Over Hold'}
                        </span>
                        <span className="sm:hidden">Nuevo</span>
                    </button>
                </div>
            }
        >
            <Head title="Servicios" />

            {/* PESTAÑAS */}
            <div className="flex gap-2 mb-4 border-b border-gray-200">
                <button
                    onClick={() => setTab('ordenes')}
                    className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                        tab === 'ordenes'
                            ? 'border-[#0277bd] text-[#0277bd]'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Órdenes de Servicio ({ordenes.length})
                </button>
                <button
                    onClick={() => setTab('overhold')}
                    className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                        tab === 'overhold'
                            ? 'border-[#0277bd] text-[#0277bd]'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Over Hold ({overHolds.length})
                </button>
            </div>

            {/* TAB 1: ÓRDENES DE SERVICIO */}
            {tab === 'ordenes' && (
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            {esAdmin ? 'Órdenes de Servicio' : 'Mis Órdenes Asignadas'} ({pagOrdenes.filtrados.length})
                        </h3>
                        <TableToolbar
                            busqueda={pagOrdenes.busqueda}
                            setBusqueda={pagOrdenes.setBusqueda}
                            porPagina={pagOrdenes.porPagina}
                            setPorPagina={pagOrdenes.setPorPagina}
                            placeholder="Buscar folio, cliente, usuario o evento..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Folio / Fecha</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Cliente / Evento</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Asignado a</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Estatus</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Total</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {pagOrdenes.paginados.length > 0 ? (
                                    pagOrdenes.paginados.map((o) => (
                                        <tr key={o.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <div className="text-sm font-mono font-bold text-[#0277bd] flex items-center gap-1.5">
                                                    {o.folio}
                                                    {o.calendario_evento_id && (
                                                        <Calendar
                                                            className="w-3.5 h-3.5 text-emerald-600"
                                                            title="Sincronizada con el calendario"
                                                        />
                                                    )}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {o.fecha}{o.hora_inicio ? ` · ${String(o.hora_inicio).slice(0, 5)}` : ''}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-semibold text-gray-900">{o.clienteNombre}</div>
                                                <div className="text-xs text-gray-500">{o.evento || '-'}</div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-sky-50 text-[#0277bd]">
                                                    <User className="w-3 h-3" />
                                                    {o.asignadoNombre}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap">
                                                <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${badgeEstatus(o.estatus)}`}>
                                                    {o.estatus}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right text-sm font-bold text-emerald-700 whitespace-nowrap">
                                                ${Number(o.total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                <button
                                                    onClick={() => setModalEquipos(o)}
                                                    title="Equipos y Diagnóstico"
                                                    className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => abrirEditarOrden(o)}
                                                    title="Editar"
                                                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                {esAdmin && (
                                                    <button
                                                        onClick={() =>
                                                            confirm(`¿Eliminar la orden ${o.folio} y su evento del calendario?`) &&
                                                            router.delete(route('servicios.ordenes.destroy', o.id))
                                                        }
                                                        title="Eliminar"
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-8 text-center text-sm text-gray-400">
                                            No hay órdenes de servicio registradas.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <TablePaginationFooter
                        totalFiltrados={pagOrdenes.filtrados.length}
                        indiceInicio={pagOrdenes.indiceInicio}
                        porPagina={pagOrdenes.porPagina}
                        paginaActual={pagOrdenes.paginaActual}
                        totalPaginas={pagOrdenes.totalPaginas}
                        setPaginaActual={pagOrdenes.setPaginaActual}
                    />
                </div>
            )}

            {/* TAB 2: OVER HOLD */}
            {tab === 'overhold' && (
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Registros Over Hold ({pagOverHold.filtrados.length})
                        </h3>
                        <TableToolbar
                            busqueda={pagOverHold.busqueda}
                            setBusqueda={pagOverHold.setBusqueda}
                            porPagina={pagOverHold.porPagina}
                            setPorPagina={pagOverHold.setPorPagina}
                            placeholder="Buscar equipo, encargado o asignados..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Equipo / Actividad</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Técnico Encargado</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Inicio</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Técnicos Asignados</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Estatus</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {pagOverHold.paginados.length > 0 ? (
                                    pagOverHold.paginados.map((oh) => (
                                        <tr key={oh.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-sm font-medium text-gray-900 max-w-xs">{oh.equipo}</td>
                                            <td className="px-4 py-3 text-sm text-gray-700">{oh.encargadoNombre}</td>
                                            <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{oh.fecha_actividad}</td>
                                            <td className="px-4 py-3 text-sm text-gray-700">{oh.tecnicos_asignados || '-'}</td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap">
                                                <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${badgeEstatus(oh.estatus)}`}>
                                                    {oh.estatus}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                <button
                                                    onClick={() => abrirEditarOH(oh)}
                                                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm('¿Eliminar este registro Over Hold?') &&
                                                        router.delete(route('servicios.overhold.destroy', oh.id))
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
                                            No hay registros Over Hold.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <TablePaginationFooter
                        totalFiltrados={pagOverHold.filtrados.length}
                        indiceInicio={pagOverHold.indiceInicio}
                        porPagina={pagOverHold.porPagina}
                        paginaActual={pagOverHold.paginaActual}
                        totalPaginas={pagOverHold.totalPaginas}
                        setPaginaActual={pagOverHold.setPaginaActual}
                    />
                </div>
            )}

            {/* MODAL: CREAR / EDITAR ORDEN DE SERVICIO */}
            {modalOrden && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">
                                {editandoOrden ? `Editar ${editandoOrden.folio}` : 'Nueva Orden de Servicio'}
                            </h3>
                            <button onClick={() => setModalOrden(false)} className="p-1 text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={guardarOrden} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Cliente</label>
                                <select
                                    value={formOrden.data.cliente_id}
                                    onChange={(e) => formOrden.setData('cliente_id', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                >
                                    <option value="">-- Seleccione --</option>
                                    {clientes.map((c) => (
                                        <option key={c.id} value={c.id}>{c.nombre}</option>
                                    ))}
                                </select>
                                {formOrden.errors.cliente_id && (
                                    <p className="text-red-500 text-xs mt-1">{formOrden.errors.cliente_id}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Usuario / Técnico Asignado *
                                </label>
                                <select
                                    value={formOrden.data.user_id}
                                    onChange={(e) => formOrden.setData('user_id', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                >
                                    <option value="">-- Seleccione usuario --</option>
                                    {usuarios.map((u) => (
                                        <option key={u.id} value={u.id}>{u.name}</option>
                                    ))}
                                </select>
                                <p className="text-[11px] text-gray-500 mt-1">
                                    La orden se guardará automáticamente en el calendario y será visible para este usuario.
                                </p>
                                {formOrden.errors.user_id && (
                                    <p className="text-red-500 text-xs mt-1">{formOrden.errors.user_id}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Evento / Motivo</label>
                                <input
                                    type="text"
                                    placeholder="Ej: Flow Fest, Garantía..."
                                    value={formOrden.data.evento}
                                    onChange={(e) => formOrden.setData('evento', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Fecha *</label>
                                    <input
                                        type="date"
                                        value={formOrden.data.fecha}
                                        onChange={(e) => formOrden.setData('fecha', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                    {formOrden.errors.fecha && (
                                        <p className="text-red-500 text-xs mt-1">{formOrden.errors.fecha}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Hora Inicio</label>
                                    <input
                                        type="time"
                                        value={formOrden.data.hora_inicio}
                                        onChange={(e) => formOrden.setData('hora_inicio', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Estatus</label>
                                <select
                                    value={formOrden.data.estatus}
                                    onChange={(e) => formOrden.setData('estatus', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                >
                                    {ESTATUS_ORDEN.map((es) => (
                                        <option key={es} value={es}>{es}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalOrden(false)}
                                    className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={formOrden.processing}
                                    className="flex-1 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] disabled:opacity-50"
                                >
                                    {editandoOrden ? 'Actualizar Orden' : 'Guardar y Agendar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: EQUIPOS DE LA ORDEN */}
            {ordenActiva && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <Settings className="w-5 h-5 text-[#0277bd]" />
                                <h3 className="text-lg font-bold text-gray-800">
                                    Equipos — {ordenActiva.folio}
                                </h3>
                            </div>
                            <button onClick={() => setModalEquipos(null)} className="p-1 text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="overflow-x-auto mb-6">
                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-3 py-2 text-center text-xs font-bold text-gray-500 uppercase">Cant.</th>
                                        <th className="px-3 py-2 text-left text-xs font-bold text-gray-500 uppercase">Equipo</th>
                                        <th className="px-3 py-2 text-left text-xs font-bold text-gray-500 uppercase">Falla</th>
                                        <th className="px-3 py-2 text-left text-xs font-bold text-gray-500 uppercase">Diagnóstico</th>
                                        <th className="px-3 py-2 text-right text-xs font-bold text-gray-500 uppercase">Refacc.</th>
                                        <th className="px-3 py-2 text-right text-xs font-bold text-gray-500 uppercase">Mano Obra</th>
                                        <th className="px-3 py-2 text-right text-xs font-bold text-gray-500 uppercase">Total</th>
                                        <th className="px-3 py-2"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {(ordenActiva.detalles || []).length > 0 ? (
                                        ordenActiva.detalles.map((d) => (
                                            <tr key={d.id}>
                                                <td className="px-3 py-2 text-center">{d.cantidad}</td>
                                                <td className="px-3 py-2 font-medium">{d.articulo?.nombre || d.equipo_texto || '-'}</td>
                                                <td className="px-3 py-2 text-xs text-gray-600">{d.falla || '-'}</td>
                                                <td className="px-3 py-2 text-xs text-gray-600">{d.diagnostico || '-'}</td>
                                                <td className="px-3 py-2 text-right">${Number(d.refacciones).toFixed(2)}</td>
                                                <td className="px-3 py-2 text-right">${Number(d.mano_obra).toFixed(2)}</td>
                                                <td className="px-3 py-2 text-right font-bold text-emerald-700">${Number(d.total).toFixed(2)}</td>
                                                <td className="px-3 py-2 text-right">
                                                    <button
                                                        onClick={() =>
                                                            router.delete(route('servicios.detalles.destroy', [ordenActiva.id, d.id]), {
                                                                preserveScroll: true,
                                                            })
                                                        }
                                                        className="text-red-600 hover:bg-red-50 p-1 rounded"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="px-3 py-4 text-center text-gray-400">
                                                Aún no hay equipos agregados a esta orden.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                {(ordenActiva.detalles || []).length > 0 && (
                                    <tfoot className="bg-gray-50 font-bold">
                                        <tr>
                                            <td colSpan="4" className="px-3 py-2 text-right text-xs uppercase text-gray-600">Totales:</td>
                                            <td className="px-3 py-2 text-right text-sm">${Number(ordenActiva.total_refacciones || 0).toFixed(2)}</td>
                                            <td className="px-3 py-2 text-right text-sm">${Number(ordenActiva.total_mano_obra || 0).toFixed(2)}</td>
                                            <td className="px-3 py-2 text-right text-sm text-emerald-700">${Number(ordenActiva.total || 0).toFixed(2)}</td>
                                            <td></td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>

                        <form onSubmit={agregarDetalle} className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-3">
                            <h4 className="text-sm font-bold text-gray-800">Agregar Equipo</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 uppercase">Cantidad *</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={formDetalle.data.cantidad}
                                        onChange={(e) => formDetalle.setData('cantidad', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div className={formDetalle.data.articulo_id ? 'sm:col-span-3' : 'sm:col-span-2'}>
                                    <label className="block text-xs font-bold text-gray-600 uppercase">Equipo (Catálogo)</label>
                                    <select
                                        value={formDetalle.data.articulo_id}
                                        onChange={(e) => formDetalle.setData('articulo_id', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    >
                                        <option value="">-- Otro / Externo --</option>
                                        {articulos.map((a) => (
                                            <option key={a.id} value={a.id}>{a.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                                {!formDetalle.data.articulo_id && (
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 uppercase">Descripción Equipo</label>
                                        <input
                                            type="text"
                                            placeholder="Ej: Pantalla LED"
                                            value={formDetalle.data.equipo_texto}
                                            onChange={(e) => formDetalle.setData('equipo_texto', e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 uppercase">Falla Reportada</label>
                                    <input
                                        type="text"
                                        value={formDetalle.data.falla}
                                        onChange={(e) => formDetalle.setData('falla', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 uppercase">Diagnóstico</label>
                                    <input
                                        type="text"
                                        value={formDetalle.data.diagnostico}
                                        onChange={(e) => formDetalle.setData('diagnostico', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 uppercase">Refacciones ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formDetalle.data.refacciones}
                                        onChange={(e) => formDetalle.setData('refacciones', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 uppercase">Mano de Obra ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formDetalle.data.mano_obra}
                                        onChange={(e) => formDetalle.setData('mano_obra', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={formDetalle.processing}
                                    className="bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] disabled:opacity-50"
                                >
                                    + Agregar Equipo
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: OVER HOLD */}
            {modalOverHold && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">
                                {editandoOverHold ? 'Editar Over Hold' : 'Nuevo Over Hold'}
                            </h3>
                            <button onClick={() => setModalOverHold(false)} className="p-1 text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={guardarOH} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Equipo / Actividad *</label>
                                <textarea
                                    rows="3"
                                    placeholder="Ej: Pantalla OUTDOOR Marca EASTAR..."
                                    value={formOH.data.equipo}
                                    onChange={(e) => formOH.setData('equipo', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {formOH.errors.equipo && (
                                    <p className="text-red-500 text-xs mt-1">{formOH.errors.equipo}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Técnico a Cargo</label>
                                <select
                                    value={formOH.data.tecnico_encargado_id}
                                    onChange={(e) => formOH.setData('tecnico_encargado_id', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                >
                                    <option value="">-- Seleccione --</option>
                                    {usuarios.map((u) => (
                                        <option key={u.id} value={u.id}>{u.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Fecha Actividad *</label>
                                    <input
                                        type="date"
                                        value={formOH.data.fecha_actividad}
                                        onChange={(e) => formOH.setData('fecha_actividad', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                    {formOH.errors.fecha_actividad && (
                                        <p className="text-red-500 text-xs mt-1">{formOH.errors.fecha_actividad}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Estatus</label>
                                    <select
                                        value={formOH.data.estatus}
                                        onChange={(e) => formOH.setData('estatus', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    >
                                        {ESTATUS_OVERHOLD.map((es) => (
                                            <option key={es} value={es}>{es}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Técnicos Asignados</label>
                                <input
                                    type="text"
                                    placeholder="Ej: Paz, Saúl, Marcos..."
                                    value={formOH.data.tecnicos_asignados}
                                    onChange={(e) => formOH.setData('tecnicos_asignados', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Observaciones</label>
                                <textarea
                                    rows="2"
                                    placeholder="Notas opcionales..."
                                    value={formOH.data.observaciones}
                                    onChange={(e) => formOH.setData('observaciones', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalOverHold(false)}
                                    className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={formOH.processing}
                                    className="flex-1 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] disabled:opacity-50"
                                >
                                    Guardar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}