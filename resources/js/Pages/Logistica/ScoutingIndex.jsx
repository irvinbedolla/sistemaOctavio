import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import {
    Compass,
    Plus,
    Pencil,
    Trash2,
    FileText,
    MapPin,
    ExternalLink,
    CheckCircle2,
    X,
    Users,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const ESTATUS_CONFIG = {
    programado: { label: 'Programado', badge: 'bg-sky-100 text-sky-800' },
    en_proceso: { label: 'En Proceso', badge: 'bg-amber-100 text-amber-800' },
    realizado: { label: 'Realizado', badge: 'bg-emerald-100 text-emerald-800' },
    cancelado: { label: 'Cancelado', badge: 'bg-red-100 text-red-800' },
};

export default function ScoutingIndex({
    scoutings = [],
    clientes = [],
    salones = [],
    areas = [],
    proveedores = [],
    tecnicos = [],
    folioSiguiente = 'SCT-0001',
}) {
    const { flash, errors } = usePage().props;
    const [filtroEstatus, setFiltroEstatus] = useState('todos');
    const [modalAbierto, setModalAbierto] = useState(false);
    const [editando, setEditando] = useState(null);
    const [procesando, setProcesando] = useState(false);

    const hoy = new Date().toISOString().slice(0, 10);

    const estadoInicialFormulario = () => ({
        fecha: hoy,
        hora: '',
        cliente_id: '',
        evento: '',
        salon_id: '',
        venue_nombre: '',
        ubicacion_venue: '',
        url_ubicacion: '',
        contacto_venue: '',
        plano_venue: null,
        fecha_montaje: hoy,
        hora_montaje: '',
        fecha_montaje_fin: hoy,
        hora_montaje_fin: '',
        fecha_ensayo: hoy,
        hora_ensayo: '',
        fecha_ensayo_fin: hoy,
        hora_ensayo_fin: '',
        fecha_evento: hoy,
        hora_evento: '',
        fecha_evento_fin: hoy,
        hora_evento_fin: '',
        fecha_desmontaje: hoy,
        hora_desmontaje: '',
        fecha_desmontaje_fin: hoy,
        hora_desmontaje_fin: '',
        estatus: 'programado',
        observaciones_generales: '',
        asignaciones: [],
    });

    const [form, setForm] = useState(estadoInicialFormulario);

    const [nuevaAsig, setNuevaAsig] = useState({
        area_id: '',
        area_nombre: '',
        proveedor_id: '',
        tecnico_user_id: '',
        tecnico: '',
        observacion_tecnica: '',
    });

    const listaFiltradaPorTab = useMemo(() => {
        if (filtroEstatus === 'todos') return scoutings;
        return scoutings.filter((s) => s.estatus === filtroEstatus);
    }, [scoutings, filtroEstatus]);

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
        listaFiltradaPorTab,
        ['folio', 'evento', 'cliente_nombre', 'venue_nombre', 'ubicacion_venue', 'contacto_venue'],
        15
    );

    const abrirNuevo = () => {
        setEditando(null);
        setForm(estadoInicialFormulario());
        setNuevaAsig({
            area_id: '',
            area_nombre: '',
            proveedor_id: '',
            tecnico_user_id: '',
            tecnico: '',
            observacion_tecnica: '',
        });
        setModalAbierto(true);
    };

    const abrirEditar = (s) => {
        setEditando(s);
        setForm({
            fecha: s.fecha || hoy,
            hora: s.hora || '',
            cliente_id: s.cliente_id || '',
            evento: s.evento || '',
            salon_id: s.salon_id || '',
            venue_nombre: s.venue_nombre || '',
            ubicacion_venue: s.ubicacion_venue || '',
            url_ubicacion: s.url_ubicacion || '',
            contacto_venue: s.contacto_venue || '',
            plano_venue: null,
            fecha_montaje: s.fecha_montaje || '',
            hora_montaje: s.hora_montaje || '',
            fecha_montaje_fin: s.fecha_montaje_fin || s.fecha_montaje || '',
            hora_montaje_fin: s.hora_montaje_fin || '',
            fecha_ensayo: s.fecha_ensayo || '',
            hora_ensayo: s.hora_ensayo || '',
            fecha_ensayo_fin: s.fecha_ensayo_fin || s.fecha_ensayo || '',
            hora_ensayo_fin: s.hora_ensayo_fin || '',
            fecha_evento: s.fecha_evento || '',
            hora_evento: s.hora_evento || '',
            fecha_evento_fin: s.fecha_evento_fin || s.fecha_evento || '',
            hora_evento_fin: s.hora_evento_fin || '',
            fecha_desmontaje: s.fecha_desmontaje || '',
            hora_desmontaje: s.hora_desmontaje || '',
            fecha_desmontaje_fin: s.fecha_desmontaje_fin || s.fecha_desmontaje || '',
            hora_desmontaje_fin: s.hora_desmontaje_fin || '',
            estatus: s.estatus || 'programado',
            observaciones_generales: s.observaciones_generales || '',
            asignaciones: (s.asignaciones || []).map((a) => ({
                area_id: a.area_id || '',
                area_nombre: a.area_nombre || '',
                proveedor_id: a.proveedor_id || '',
                tecnico_user_id: a.tecnico_user_id || '',
                tecnico: a.tecnico || '',
                observacion_tecnica: a.observacion_tecnica || '',
            })),
        });
        setNuevaAsig({
            area_id: '',
            area_nombre: '',
            proveedor_id: '',
            tecnico_user_id: '',
            tecnico: '',
            observacion_tecnica: '',
        });
        setModalAbierto(true);
    };

    // Al seleccionar un Venue del <select>, carga solo ubicación y URL; el contacto se ingresa manualmente
    const alCambiarSalon = (salonId) => {
        const salon = salones.find((item) => Number(item.id) === Number(salonId));
        if (!salon) {
            setForm((prev) => ({
                ...prev,
                salon_id: '',
                venue_nombre: '',
                ubicacion_venue: '',
                url_ubicacion: '',
            }));
            return;
        }

        setForm((prev) => ({
            ...prev,
            salon_id: salonId,
            venue_nombre: salon.nombre || '',
            ubicacion_venue: salon.direccion || '',
            url_ubicacion: salon.url || prev.url_ubicacion,
        }));
    };
    
    const agregarAsignacion = () => {
        const tieneAlgo =
            nuevaAsig.area_id ||
            nuevaAsig.area_nombre.trim() ||
            nuevaAsig.proveedor_id ||
            nuevaAsig.tecnico_user_id ||
            nuevaAsig.observacion_tecnica.trim();

        if (!tieneAlgo) return;

        const areaEncontrada = areas.find((a) => Number(a.id) === Number(nuevaAsig.area_id));
        const tecEncontrado = tecnicos.find((t) => Number(t.id) === Number(nuevaAsig.tecnico_user_id));

        setForm((prev) => ({
            ...prev,
            asignaciones: [
                ...prev.asignaciones,
                {
                    ...nuevaAsig,
                    area_nombre: areaEncontrada ? areaEncontrada.nombre : nuevaAsig.area_nombre,
                    tecnico: tecEncontrado ? tecEncontrado.nombre : nuevaAsig.tecnico,
                },
            ],
        }));

        setNuevaAsig({
            area_id: '',
            area_nombre: '',
            proveedor_id: '',
            tecnico_user_id: '',
            tecnico: '',
            observacion_tecnica: '',
        });
    };

    const actualizarAsignacionFila = (idx, campo, valor) => {
        setForm((prev) => {
            const copia = [...prev.asignaciones];
            const actualizada = { ...copia[idx], [campo]: valor };
            if (campo === 'tecnico_user_id') {
                const tec = tecnicos.find((t) => Number(t.id) === Number(valor));
                actualizada.tecnico = tec ? tec.nombre : '';
            }
            copia[idx] = actualizada;
            return { ...prev, asignaciones: copia };
        });
    };

    const quitarAsignacion = (idx) => {
        setForm((prev) => ({
            ...prev,
            asignaciones: prev.asignaciones.filter((_, i) => i !== idx),
        }));
    };

    const guardar = (e) => {
        e.preventDefault();
        setProcesando(true);

        let asignacionesFinales = [...form.asignaciones];
        const pendiente =
            nuevaAsig.area_id ||
            nuevaAsig.area_nombre.trim() ||
            nuevaAsig.proveedor_id ||
            nuevaAsig.tecnico_user_id ||
            nuevaAsig.observacion_tecnica.trim();

        if (pendiente) {
            const areaEncontrada = areas.find((a) => Number(a.id) === Number(nuevaAsig.area_id));
            const tecEncontrado = tecnicos.find(
                (t) => Number(t.id) === Number(nuevaAsig.tecnico_user_id)
            );
            asignacionesFinales.push({
                ...nuevaAsig,
                area_nombre: areaEncontrada ? areaEncontrada.nombre : nuevaAsig.area_nombre,
                tecnico: tecEncontrado ? tecEncontrado.nombre : nuevaAsig.tecnico,
            });
        }

        const payload = { ...form, asignaciones: asignacionesFinales };
        const url = editando
            ? route('logistica.scouting.update', editando.id)
            : route('logistica.scouting.store');

        router.post(url, payload, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setModalAbierto(false),
            onFinish: () => setProcesando(false),
        });
    };

    const cambiarEstatusRapido = (scoutingId, nuevoEstatus) => {
        router.patch(
            route('logistica.scouting.status', scoutingId),
            { estatus: nuevoEstatus },
            { preserveScroll: true }
        );
    };

    const eliminar = (s) => {
        if (!confirm(`¿Seguro que deseas eliminar el scouting ${s.folio} (${s.evento})?`)) return;
        router.delete(route('logistica.scouting.destroy', s.id), { preserveScroll: true });
    };

    const obtenerNombreProveedor = (id) =>
        proveedores.find((p) => Number(p.id) === Number(id))?.nombre || '-';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <Compass className="w-6 h-6 text-[#0277bd]" />
                            Logística — Scouting de Eventos
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Programación de visitas técnicas, planos de venue, cronograma y asignación de técnicos
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={abrirNuevo}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0277bd] text-white text-xs font-bold rounded-lg hover:bg-[#01579b] uppercase shadow-xs"
                    >
                        <Plus className="w-4 h-4" />
                        Agendar Scouting
                    </button>
                </div>
            }
        >
            <Head title="Logística - Scouting" />

            {flash?.success && (
                <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>{flash.success}</span>
                </div>
            )}

            {/* PESTAÑAS DE FILTRO */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="inline-flex rounded-xl bg-white p-1 border border-gray-200 shadow-2xs text-xs">
                    <button
                        type="button"
                        onClick={() => setFiltroEstatus('todos')}
                        className={`px-4 py-1.5 rounded-lg font-bold transition ${
                            filtroEstatus === 'todos'
                                ? 'bg-[#0277bd] text-white'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        Todos ({scoutings.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setFiltroEstatus('programado')}
                        className={`px-4 py-1.5 rounded-lg font-bold transition ${
                            filtroEstatus === 'programado'
                                ? 'bg-[#0277bd] text-white'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        Scouting Programado ({scoutings.filter((s) => s.estatus === 'programado').length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setFiltroEstatus('realizado')}
                        className={`px-4 py-1.5 rounded-lg font-bold transition ${
                            filtroEstatus === 'realizado'
                                ? 'bg-emerald-600 text-white'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        Scouting Realizado ({scoutings.filter((s) => s.estatus === 'realizado').length})
                    </button>
                </div>
            </div>

            {/* TABLA PRINCIPAL */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div className="mb-4 pb-3 border-b border-gray-100">
                    <TableToolbar
                        busqueda={busqueda}
                        setBusqueda={setBusqueda}
                        porPagina={porPagina}
                        setPorPagina={setPorPagina}
                        placeholder="Buscar folio, evento, cliente, venue, ubicación..."
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-xs">
                        <thead className="bg-[#0277bd] text-white">
                            <tr>
                                <th className="px-3 py-3 text-left font-bold uppercase">Scouting</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Nombre del Evento</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Fecha / Hora</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Contacto / Tel. Venue</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Plano Venue</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Ubicación del Venue</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Cliente</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Contacto Teléfono</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Técnicos</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Status</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginados.length > 0 ? (
                                paginados.map((s) => {
                                    const st = ESTATUS_CONFIG[s.estatus] || ESTATUS_CONFIG.programado;
                                    return (
                                        <tr key={s.id} className="hover:bg-sky-50/50">
                                            <td className="px-3 py-3 whitespace-nowrap font-extrabold text-[#0277bd]">
                                                <button
                                                    type="button"
                                                    onClick={() => abrirEditar(s)}
                                                    className="hover:underline"
                                                >
                                                    {s.folio}
                                                </button>
                                            </td>
                                            <td className="px-3 py-3 font-bold text-gray-900">
                                                <div>{s.evento}</div>
                                                {s.venue_nombre && (
                                                    <div className="text-[11px] font-normal text-gray-500">
                                                        Venue: {s.venue_nombre}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-3 py-3 text-center whitespace-nowrap text-gray-700">
                                                <div className="font-semibold">{s.fecha}</div>
                                                <div className="text-[11px] text-gray-500">
                                                    {s.hora || '--:--'}
                                                </div>
                                            </td>
                                            <td className="px-3 py-3 text-gray-700">
                                                {s.contacto_venue || '-'}
                                            </td>
                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                                {s.plano_venue_url ? (
                                                    <a
                                                        href={s.plano_venue_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-700 rounded-lg font-bold hover:bg-red-100"
                                                    >
                                                        <FileText className="w-3.5 h-3.5" />
                                                        Plano
                                                    </a>
                                                ) : (
                                                    <span className="text-gray-400">-</span>
                                                )}
                                            </td>
                                            <td className="px-3 py-3 text-gray-700 max-w-xs">
                                                <div className="line-clamp-2">
                                                    {s.ubicacion_venue || '-'}
                                                </div>
                                                {s.url_ubicacion && (
                                                    <a
                                                        href={s.url_ubicacion}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 text-[11px] text-[#0277bd] font-bold hover:underline mt-0.5"
                                                    >
                                                        <MapPin className="w-3 h-3" />
                                                        Ver mapa
                                                        <ExternalLink className="w-2.5 h-2.5" />
                                                    </a>
                                                )}
                                            </td>
                                            <td className="px-3 py-3 font-bold text-gray-900">
                                                {s.cliente_nombre}
                                            </td>
                                            <td className="px-3 py-3 text-gray-700 whitespace-nowrap">
                                                {s.cliente_contacto_tel}
                                            </td>
                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-bold">
                                                    <Users className="w-3 h-3 text-[#0277bd]" />
                                                    {s.asignaciones?.length || 0}
                                                </span>
                                            </td>
                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                                <select
                                                    value={s.estatus}
                                                    onChange={(e) =>
                                                        cambiarEstatusRapido(s.id, e.target.value)
                                                    }
                                                    className={`rounded-full border-0 text-[11px] font-bold uppercase py-1 pl-2.5 pr-6 cursor-pointer ${st.badge}`}
                                                >
                                                    <option value="programado">Programado</option>
                                                    <option value="en_proceso">En Proceso</option>
                                                    <option value="realizado">Realizado</option>
                                                    <option value="cancelado">Cancelado</option>
                                                </select>
                                            </td>
                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                                <div className="flex items-center justify-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => abrirEditar(s)}
                                                        className="p-1.5 text-[#0277bd] hover:bg-sky-100 rounded-lg"
                                                        title="Editar scouting y técnicos"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => eliminar(s)}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                        title="Eliminar"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="11" className="px-4 py-8 text-center text-gray-400">
                                        No hay registros de scouting en esta vista.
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

            {/* MODAL UNIFICADO */}
            {modalAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full p-6 border border-gray-100 my-8 max-h-[92vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b pb-3 mb-4">
                            <div>
                                <h3 className="text-lg font-extrabold text-gray-900">
                                    {editando
                                        ? `Editar Scouting ${editando.folio}`
                                        : `Agendar Scouting (${folioSiguiente})`}
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Datos del venue, cronograma inicio/fin de operación y asignación de técnicos
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalAbierto(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={guardar} className="space-y-5 text-xs">
                            {/* SECCIÓN 1: DATOS GENERALES */}
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Fecha Scouting *
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={form.fecha}
                                        onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>

                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Hora Scouting
                                    </label>
                                    <input
                                        type="time"
                                        value={form.hora}
                                        onChange={(e) => setForm({ ...form, hora: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>

                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Cliente
                                    </label>
                                    <select
                                        value={form.cliente_id}
                                        onChange={(e) =>
                                            setForm({ ...form, cliente_id: e.target.value })
                                        }
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    >
                                        <option value="">-- Seleccionar Cliente --</option>
                                        {clientes.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Status *
                                    </label>
                                    <select
                                        value={form.estatus}
                                        onChange={(e) => setForm({ ...form, estatus: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 text-xs py-2 font-bold"
                                    >
                                        <option value="programado">Programado</option>
                                        <option value="en_proceso">En Proceso</option>
                                        <option value="realizado">Realizado</option>
                                        <option value="cancelado">Cancelado</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Nombre del Evento *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={form.evento}
                                        onChange={(e) => setForm({ ...form, evento: e.target.value })}
                                        placeholder="Ej. Congreso Anual / Expo"
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                    {errors.evento && (
                                        <p className="text-red-600 mt-1">{errors.evento}</p>
                                    )}
                                </div>

                                {/* SELECT DE VENUE CON AUTOCOMPLETADO */}
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Venue / Salón *
                                    </label>
                                    <select
                                        value={form.salon_id}
                                        onChange={(e) => alCambiarSalon(e.target.value)}
                                        className="w-full rounded-lg border-gray-300 text-xs py-2 font-semibold"
                                    >
                                        <option value="">-- Seleccionar Venue --</option>
                                        {salones.map((sal) => (
                                            <option key={sal.id} value={sal.id}>
                                                {sal.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Contacto del Venue
                                    </label>
                                    <input
                                        type="text"
                                        value={form.contacto_venue}
                                        onChange={(e) =>
                                            setForm({ ...form, contacto_venue: e.target.value })
                                        }
                                        placeholder="Nombre y teléfono del contacto en venue"
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Ubicación / Dirección del Venue
                                    </label>
                                    <input
                                        type="text"
                                        value={form.ubicacion_venue}
                                        onChange={(e) =>
                                            setForm({ ...form, ubicacion_venue: e.target.value })
                                        }
                                        placeholder="Se carga al elegir venue"
                                        className="w-full rounded-lg border-gray-300 bg-gray-50 text-xs py-2"
                                    />
                                </div>

                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Link / URL Ubicación (Maps)
                                    </label>
                                    <input
                                        type="text"
                                        value={form.url_ubicacion}
                                        onChange={(e) =>
                                            setForm({ ...form, url_ubicacion: e.target.value })
                                        }
                                        placeholder="https://maps.google.com/..."
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>

                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Plano del Venue (PDF / Imagen)
                                    </label>
                                    <input
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                plano_venue: e.target.files[0] || null,
                                            })
                                        }
                                        className="w-full text-xs text-gray-600"
                                    />
                                </div>
                            </div>

                            {/* SECCIÓN 2: CRONOGRAMA CON FECHA/HORA INICIO Y FIN */}
                            <div className="bg-sky-50/70 p-4 rounded-xl border border-sky-100">
                                <h4 className="font-extrabold text-[#01579b] uppercase mb-3">
                                    Cronograma Operativo (Inicio y Fin)
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                    {/* 1. MONTAJE */}
                                    <div className="bg-white p-3 rounded-lg border border-gray-200 space-y-2">
                                        <span className="block font-extrabold text-[#0277bd] uppercase text-[11px] border-b pb-1">
                                            1. Montaje
                                        </span>
                                        <div>
                                            <span className="block text-[10px] font-bold text-gray-500 uppercase">
                                                Inicio (Fecha y Hora)
                                            </span>
                                            <div className="grid grid-cols-2 gap-1 mt-0.5">
                                                <input
                                                    type="date"
                                                    value={form.fecha_montaje}
                                                    onChange={(e) =>
                                                        setForm({ ...form, fecha_montaje: e.target.value })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                                <input
                                                    type="time"
                                                    value={form.hora_montaje}
                                                    onChange={(e) =>
                                                        setForm({ ...form, hora_montaje: e.target.value })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] font-bold text-gray-500 uppercase">
                                                Fin (Fecha y Hora)
                                            </span>
                                            <div className="grid grid-cols-2 gap-1 mt-0.5">
                                                <input
                                                    type="date"
                                                    value={form.fecha_montaje_fin}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            fecha_montaje_fin: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                                <input
                                                    type="time"
                                                    value={form.hora_montaje_fin}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            hora_montaje_fin: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* 2. ENSAYOS */}
                                    <div className="bg-white p-3 rounded-lg border border-gray-200 space-y-2">
                                        <span className="block font-extrabold text-[#0277bd] uppercase text-[11px] border-b pb-1">
                                            2. Ensayos
                                        </span>
                                        <div>
                                            <span className="block text-[10px] font-bold text-gray-500 uppercase">
                                                Inicio (Fecha y Hora)
                                            </span>
                                            <div className="grid grid-cols-2 gap-1 mt-0.5">
                                                <input
                                                    type="date"
                                                    value={form.fecha_ensayo}
                                                    onChange={(e) =>
                                                        setForm({ ...form, fecha_ensayo: e.target.value })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                                <input
                                                    type="time"
                                                    value={form.hora_ensayo}
                                                    onChange={(e) =>
                                                        setForm({ ...form, hora_ensayo: e.target.value })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] font-bold text-gray-500 uppercase">
                                                Fin (Fecha y Hora)
                                            </span>
                                            <div className="grid grid-cols-2 gap-1 mt-0.5">
                                                <input
                                                    type="date"
                                                    value={form.fecha_ensayo_fin}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            fecha_ensayo_fin: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                                <input
                                                    type="time"
                                                    value={form.hora_ensayo_fin}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            hora_ensayo_fin: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* 3. EVENTO */}
                                    <div className="bg-white p-3 rounded-lg border border-gray-200 space-y-2">
                                        <span className="block font-extrabold text-emerald-700 uppercase text-[11px] border-b pb-1">
                                            3. Evento
                                        </span>
                                        <div>
                                            <span className="block text-[10px] font-bold text-gray-500 uppercase">
                                                Inicio (Fecha y Hora)
                                            </span>
                                            <div className="grid grid-cols-2 gap-1 mt-0.5">
                                                <input
                                                    type="date"
                                                    value={form.fecha_evento}
                                                    onChange={(e) =>
                                                        setForm({ ...form, fecha_evento: e.target.value })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                                <input
                                                    type="time"
                                                    value={form.hora_evento}
                                                    onChange={(e) =>
                                                        setForm({ ...form, hora_evento: e.target.value })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] font-bold text-gray-500 uppercase">
                                                Fin (Fecha y Hora)
                                            </span>
                                            <div className="grid grid-cols-2 gap-1 mt-0.5">
                                                <input
                                                    type="date"
                                                    value={form.fecha_evento_fin}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            fecha_evento_fin: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                                <input
                                                    type="time"
                                                    value={form.hora_evento_fin}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            hora_evento_fin: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* 4. DESMONTAJE */}
                                    <div className="bg-white p-3 rounded-lg border border-gray-200 space-y-2">
                                        <span className="block font-extrabold text-amber-700 uppercase text-[11px] border-b pb-1">
                                            4. Desmontaje
                                        </span>
                                        <div>
                                            <span className="block text-[10px] font-bold text-gray-500 uppercase">
                                                Inicio (Fecha y Hora)
                                            </span>
                                            <div className="grid grid-cols-2 gap-1 mt-0.5">
                                                <input
                                                    type="date"
                                                    value={form.fecha_desmontaje}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            fecha_desmontaje: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                                <input
                                                    type="time"
                                                    value={form.hora_desmontaje}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            hora_desmontaje: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] font-bold text-gray-500 uppercase">
                                                Fin (Fecha y Hora)
                                            </span>
                                            <div className="grid grid-cols-2 gap-1 mt-0.5">
                                                <input
                                                    type="date"
                                                    value={form.fecha_desmontaje_fin}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            fecha_desmontaje_fin: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                                <input
                                                    type="time"
                                                    value={form.hora_desmontaje_fin}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            hora_desmontaje_fin: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded border-gray-300 text-[11px] py-1 px-1.5"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* SECCIÓN 3: ASIGNACIÓN DE ÁREAS, PROVEEDORES Y TÉCNICOS (SELECT DE USUARIOS CON ROL TÉCNICO) */}
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-extrabold text-gray-800 uppercase">
                                        Áreas, Proveedores y Técnicos Asignados
                                    </h4>
                                    <span className="text-[11px] text-gray-500">
                                        Técnicos filtrados desde Usuarios con rol Técnico
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end bg-white p-3 rounded-lg border border-gray-200">
                                    <div className="sm:col-span-3">
                                        <label className="block font-bold text-gray-600 uppercase mb-1 text-[10px]">
                                            Área
                                        </label>
                                        {areas.length > 0 ? (
                                            <select
                                                value={nuevaAsig.area_id}
                                                onChange={(e) =>
                                                    setNuevaAsig({
                                                        ...nuevaAsig,
                                                        area_id: e.target.value,
                                                    })
                                                }
                                                className="w-full rounded border-gray-300 text-xs py-1.5"
                                            >
                                                <option value="">-- Área --</option>
                                                {areas.map((a) => (
                                                    <option key={a.id} value={a.id}>
                                                        {a.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <input
                                                type="text"
                                                value={nuevaAsig.area_nombre}
                                                onChange={(e) =>
                                                    setNuevaAsig({
                                                        ...nuevaAsig,
                                                        area_nombre: e.target.value,
                                                    })
                                                }
                                                placeholder="Ej. Audio / Iluminación"
                                                className="w-full rounded border-gray-300 text-xs py-1.5"
                                            />
                                        )}
                                    </div>

                                    <div className="sm:col-span-3">
                                        <label className="block font-bold text-gray-600 uppercase mb-1 text-[10px]">
                                            Proveedor
                                        </label>
                                        <select
                                            value={nuevaAsig.proveedor_id}
                                            onChange={(e) =>
                                                setNuevaAsig({
                                                    ...nuevaAsig,
                                                    proveedor_id: e.target.value,
                                                })
                                            }
                                            className="w-full rounded border-gray-300 text-xs py-1.5"
                                        >
                                            <option value="">-- Proveedor --</option>
                                            {proveedores.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.nombre}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="block font-bold text-gray-600 uppercase mb-1 text-[10px]">
                                            Técnico
                                        </label>
                                        <select
                                            value={nuevaAsig.tecnico_user_id}
                                            onChange={(e) =>
                                                setNuevaAsig({
                                                    ...nuevaAsig,
                                                    tecnico_user_id: e.target.value,
                                                })
                                            }
                                            className="w-full rounded border-gray-300 text-xs py-1.5"
                                        >
                                            <option value="">-- Técnico --</option>
                                            {tecnicos.map((t) => (
                                                <option key={t.id} value={t.id}>
                                                    {t.nombre}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="sm:col-span-3">
                                        <label className="block font-bold text-gray-600 uppercase mb-1 text-[10px]">
                                            Campo llenado por técnico
                                        </label>
                                        <input
                                            type="text"
                                            value={nuevaAsig.observacion_tecnica}
                                            onChange={(e) =>
                                                setNuevaAsig({
                                                    ...nuevaAsig,
                                                    observacion_tecnica: e.target.value,
                                                })
                                            }
                                            placeholder="Requerimientos / notas"
                                            className="w-full rounded border-gray-300 text-xs py-1.5"
                                        />
                                    </div>

                                    <div className="sm:col-span-1">
                                        <button
                                            type="button"
                                            onClick={agregarAsignacion}
                                            className="w-full py-1.5 px-2 bg-[#0277bd] text-white rounded font-bold hover:bg-[#01579b]"
                                            title="Agregar fila"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                {form.asignaciones.length > 0 && (
                                    <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
                                        <table className="min-w-full divide-y divide-gray-200 text-xs">
                                            <thead className="bg-gray-100 text-gray-700">
                                                <tr>
                                                    <th className="px-3 py-2 text-left font-bold uppercase">
                                                        Área
                                                    </th>
                                                    <th className="px-3 py-2 text-left font-bold uppercase">
                                                        Proveedor
                                                    </th>
                                                    <th className="px-3 py-2 text-left font-bold uppercase">
                                                        Técnico
                                                    </th>
                                                    <th className="px-3 py-2 text-left font-bold uppercase">
                                                        Campo llenado por el técnico
                                                    </th>
                                                    <th className="px-2 py-2 text-center"></th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {form.asignaciones.map((item, idx) => (
                                                    <tr key={idx}>
                                                        <td className="px-3 py-2 font-semibold text-gray-800">
                                                            {item.area_nombre || '-'}
                                                        </td>
                                                        <td className="px-3 py-2 text-gray-700">
                                                            {obtenerNombreProveedor(item.proveedor_id)}
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <select
                                                                value={item.tecnico_user_id}
                                                                onChange={(e) =>
                                                                    actualizarAsignacionFila(
                                                                        idx,
                                                                        'tecnico_user_id',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                className="w-full rounded border-gray-200 text-xs py-1"
                                                            >
                                                                <option value="">-- Técnico --</option>
                                                                {tecnicos.map((t) => (
                                                                    <option key={t.id} value={t.id}>
                                                                        {t.nombre}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <input
                                                                type="text"
                                                                value={item.observacion_tecnica}
                                                                onChange={(e) =>
                                                                    actualizarAsignacionFila(
                                                                        idx,
                                                                        'observacion_tecnica',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="Observación técnica..."
                                                                className="w-full rounded border-gray-200 text-xs py-1"
                                                            />
                                                        </td>
                                                        <td className="px-2 py-2 text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => quitarAsignacion(idx)}
                                                                className="text-red-600 hover:text-red-800 font-bold"
                                                            >
                                                                Quitar
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t">
                                <button
                                    type="button"
                                    onClick={() => setModalAbierto(false)}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-bold"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={procesando}
                                    className="px-5 py-2 bg-[#0277bd] text-white rounded-lg font-bold hover:bg-[#01579b] disabled:opacity-50"
                                >
                                    {procesando ? 'Guardando...' : 'Guardar Scouting'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}