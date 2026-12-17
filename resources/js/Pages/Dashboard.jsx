import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import {
    Plus,
    Filter,
    X,
    Trash2,
    Calendar as CalendarIcon,
    ChevronLeft,
    ChevronRight,
    CheckSquare,
} from 'lucide-react';

const COLORES_DISPONIBLES = [
    { nombre: 'Morado (General)', valor: '#0277bd' },
    { nombre: 'Azul (Operación / Rentas)', valor: '#1d4ed8' },
    { nombre: 'Verde (Confirmado / Listo)', valor: '#15803d' },
    { nombre: 'Naranja (Seguimiento)', valor: '#d97706' },
    { nombre: 'Rojo (Urgente / Prioridad)', valor: '#dc2626' },
    { nombre: 'Gris (Informativo)', valor: '#4b5563' },
];

const MESES = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const DIAS_SEMANA = ['lun.', 'mar.', 'mié.', 'jue.', 'vie.', 'sáb.', 'dom.'];

export default function Dashboard({
    eventos = [],
    departamentos = [],
    usuarios = [],
    filtros = {},
    permisos_cal = { puede_crear: false, es_super: false, es_jefe: false, mi_depto_id: null },
}) {
    const hoy = new Date();
    const [mesActual, setMesActual] = useState(hoy.getMonth());
    const [anioActual, setAnioActual] = useState(hoy.getFullYear());

    const [modalAbierto, setModalAbierto] = useState(false);
    const [eventoEditando, setEventoEditando] = useState(null);
    const [puedeEliminarEvento, setPuedeEliminarEvento] = useState(false);
    const [eventoDetalle, setEventoDetalle] = useState(null);

    const { data, setData, post, put, delete: destroy, reset, processing, errors } = useForm({
        titulo: '',
        color: '#0277bd',
        fecha_inicio: '',
        mensaje: '',
        departamentos: [],
    });

    // Alternar selección de un departamento en los checkboxes
    const toggleDepartamento = (deptoId) => {
        if (data.departamentos.includes(deptoId)) {
            setData(
                'departamentos',
                data.departamentos.filter((id) => id !== deptoId)
            );
        } else {
            setData('departamentos', [...data.departamentos, deptoId]);
        }
    };

    const toggleTodosDeptos = () => {
        if (data.departamentos.length === departamentos.length) {
            setData('departamentos', []);
        } else {
            setData('departamentos', departamentos.map((d) => d.id));
        }
    };

    // Abrir modal al hacer clic en un día del calendario o en "Agregar Evento"
    const abrirNuevoEnFecha = (fechaStr) => {
        setEventoDetalle(null);
        if (!permisos_cal.puede_crear) return;
        setEventoEditando(null);
        setPuedeEliminarEvento(false);
        setData({
            titulo: '',
            color: '#0277bd',
            fecha_inicio: `${fechaStr}T09:00`,
            mensaje: '',
            departamentos:
                permisos_cal.es_jefe && !permisos_cal.es_super && permisos_cal.mi_depto_id
                    ? [permisos_cal.mi_depto_id]
                    : [],
        });
        setModalAbierto(true);
    };

    // Abrir modal al hacer clic en un evento existente
    const abrirEvento = (e, ev) => {
        e.stopPropagation();
        setEventoDetalle(ev);
        setEventoEditando(ev.id);
        setPuedeEliminarEvento(Boolean(ev.puede_eliminar));
        setData({
            titulo: ev.titulo,
            color: ev.color || '#0277bd',
            fecha_inicio: (ev.fecha_inicio || '').replace(' ', 'T').slice(0, 16),
            mensaje: ev.mensaje || '',
            departamentos: ev.departamentos_id || [],
        });
        setModalAbierto(true);
    };

    const guardarEvento = (e) => {
        e.preventDefault();
        if (eventoEditando) {
            put(route('calendario.update', eventoEditando), {
                onSuccess: () => {
                    setModalAbierto(false);
                    reset();
                },
            });
        } else {
            post(route('calendario.store'), {
                onSuccess: () => {
                    setModalAbierto(false);
                    reset();
                },
            });
        }
    };

    const eliminarEvento = () => {
        if (confirm('¿Estás seguro de eliminar este evento del calendario?')) {
            destroy(route('calendario.destroy', eventoEditando), {
                onSuccess: () => {
                    setModalAbierto(false);
                    reset();
                },
            });
        }
    };

    // Cálculo de días del mes para la cuadrícula (Lunes a Domingo)
    const primerDiaMes = new Date(anioActual, mesActual, 1);
    const ultimoDiaMes = new Date(anioActual, mesActual + 1, 0);
    const diaSemanaInicio = (primerDiaMes.getDay() + 6) % 7; // Lunes = 0 ... Domingo = 6
    const totalDiasMes = ultimoDiaMes.getDate();

    const celdas = [];
    for (let i = 0; i < diaSemanaInicio; i++) {
        celdas.push(null);
    }
    for (let d = 1; d <= totalDiasMes; d++) {
        celdas.push(d);
    }

    const mesAnterior = () => {
        if (mesActual === 0) {
            setMesActual(11);
            setAnioActual(anioActual - 1);
        } else {
            setMesActual(mesActual - 1);
        }
    };

    const mesSiguiente = () => {
        if (mesActual === 11) {
            setMesActual(0);
            setAnioActual(anioActual + 1);
        } else {
            setMesActual(mesActual + 1);
        }
    };

    const irAHoy = () => {
        setMesActual(hoy.getMonth());
        setAnioActual(hoy.getFullYear());
    };

    const aplicarFiltro = (campo, valor) => {
        router.get(
            route('dashboard'),
            { ...filtros, [campo]: valor || undefined },
            { preserveState: true, replace: true }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <CalendarIcon className="w-6 h-6 text-[#0277bd]" />
                            Calendario Operativo y Mensajería
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {permisos_cal.es_super && 'Vista Global: Todos los departamentos y usuarios'}
                            {permisos_cal.es_jefe && !permisos_cal.es_super && 'Vista Jefatura: Mensajes de tu departamento'}
                            {!permisos_cal.puede_crear && 'Vista Consulta: Mensajes asignados'}
                        </p>
                    </div>

                    {permisos_cal.puede_crear && (
                        <button
                            onClick={() => {
                                const fechaHoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
                                abrirNuevoEnFecha(fechaHoyStr);
                            }}
                            className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#01579b] shadow-xs"
                        >
                            <Plus className="w-4 h-4" />
                            Agregar Evento
                        </button>
                    )}
                </div>
            }
        >
            <Head title="Inicio - Calendario" />

            {/* BARRA DE FILTROS PARA SUPER USUARIO */}
            {permisos_cal.es_super && (
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-6 flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                        <Filter className="w-4 h-4 text-[#0277bd]" />
                        <span>Filtrar por:</span>
                    </div>

                    <select
                        value={filtros.departamento_id || ''}
                        onChange={(e) => aplicarFiltro('departamento_id', e.target.value)}
                        className="rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                    >
                        <option value="">-- Todos los Departamentos --</option>
                        {departamentos.map((d) => (
                            <option key={d.id} value={d.id}>{d.nombre}</option>
                        ))}
                    </select>

                    <select
                        value={filtros.usuario_id || ''}
                        onChange={(e) => aplicarFiltro('usuario_id', e.target.value)}
                        className="rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                    >
                        <option value="">-- Todos los Usuarios --</option>
                        {usuarios.map((u) => (
                            <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                    </select>

                    {(filtros.departamento_id || filtros.usuario_id) && (
                        <button
                            onClick={() => router.get(route('dashboard'))}
                            className="text-xs text-red-600 hover:underline font-medium"
                        >
                            Limpiar filtros
                        </button>
                    )}
                </div>
            )}

            {/* CALENDARIO MENSUAL */}
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                {/* Controles de Navegación del Mes */}
                <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={mesAnterior}
                            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            onClick={mesSiguiente}
                            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                        <button
                            onClick={irAHoy}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700"
                        >
                            Hoy
                        </button>
                    </div>

                    <h3 className="text-xl font-bold text-gray-800 capitalize">
                        {MESES[mesActual]} {anioActual}
                    </h3>

                    <div className="text-xs text-gray-400 hidden sm:block">
                        {permisos_cal.puede_crear ? 'Haz clic en un día para agregar evento' : 'Modo solo lectura'}
                    </div>
                </div>

                {/* Encabezado Días de la Semana */}
                <div className="grid grid-cols-7 border-t border-l border-gray-200 bg-gray-50">
                    {DIAS_SEMANA.map((dia) => (
                        <div
                            key={dia}
                            className="py-2 text-center text-xs font-bold text-gray-600 border-r border-b border-gray-200"
                        >
                            {dia}
                        </div>
                    ))}
                </div>

                {/* Cuadrícula de Días */}
                <div className="grid grid-cols-7 border-l border-gray-200">
                    {celdas.map((dia, index) => {
                        if (!dia) {
                            return (
                                <div
                                    key={`vacio-${index}`}
                                    className="min-h-[105px] bg-gray-50/60 border-r border-b border-gray-200"
                                />
                            );
                        }

                        const fechaStr = `${anioActual}-${String(mesActual + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
                        const esHoy =
                            dia === hoy.getDate() &&
                            mesActual === hoy.getMonth() &&
                            anioActual === hoy.getFullYear();

                        const eventosDelDia = eventos.filter((ev) => {
                            const ini = (ev.fecha_inicio || '').slice(0, 10);
                            const fin = (ev.fecha_fin || ev.fecha_inicio || '').slice(0, 10);
                            return fechaStr >= ini && fechaStr <= fin;
                        });

                        return (
                            <div
                                key={fechaStr}
                                onClick={() => abrirNuevoEnFecha(fechaStr)}
                                className={`min-h-[105px] p-1.5 border-r border-b border-gray-200 transition-colors ${
                                    permisos_cal.puede_crear ? 'cursor-pointer hover:bg-sky-50/40' : ''
                                } ${esHoy ? 'bg-amber-50/70' : 'bg-white'}`}
                            >
                                <div className="flex justify-end mb-1">
                                    <span
                                        className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                                            esHoy
                                                ? 'bg-[#0277bd] text-white'
                                                : 'text-gray-600'
                                        }`}
                                    >
                                        {dia}
                                    </span>
                                </div>

                                <div className="space-y-1 -mx-1.5">
                                    {eventosDelDia.map((ev) => {
                                        const ini = (ev.fecha_inicio || '').slice(0, 10);
                                        const fin = (ev.fecha_fin || ev.fecha_inicio || '').slice(0, 10);
                                        const esInicio = fechaStr === ini;
                                        const esFin = fechaStr === fin;
                                        const esUnico = esInicio && esFin;

                                        // Esquinas redondeadas solo al inicio y al final del rango
                                        const claseBorde = esUnico
                                            ? 'mx-1.5 rounded'
                                            : esInicio
                                            ? 'ml-1.5 mr-0 rounded-l'
                                            : esFin
                                            ? 'ml-0 mr-1.5 rounded-r'
                                            : 'mx-0 rounded-none';

                                        // Mostrar la hora y título al inicio (o si inicia semana en lunes)
                                        const esLunes = index % 7 === 0;
                                        const mostrarTexto = esInicio || esLunes;

                                        return (
                                            <div
                                                key={ev.id}
                                                onClick={(e) => abrirEvento(e, ev)}
                                                style={{ backgroundColor: ev.color }}
                                                className={`px-2 py-1 text-white text-[11px] font-medium truncate shadow-2xs hover:opacity-90 cursor-pointer h-[22px] leading-[14px] ${claseBorde}`}
                                                title={`${ev.titulo} (${(ev.departamentos || []).join(', ')})`}
                                            >
                                                {mostrarTexto ? (
                                                    <>
                                                        {esInicio && (
                                                            <span className="font-bold mr-1">
                                                                {(ev.fecha_inicio || '').slice(11, 16)}
                                                            </span>
                                                        )}
                                                        {ev.titulo}
                                                    </>
                                                ) : (
                                                    <span className="opacity-0">.</span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* MODAL AGREGAR / EDITAR / CONSULTAR EVENTO */}
            {modalAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-gray-200 overflow-hidden">
                        {/* Cabecera Modal */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-800">
                                {eventoDetalle && ['scouting', 'renta', 'compra', 'importacion'].includes(eventoDetalle.origen_tipo)
                                    ? 'Resumen del Evento'
                                    : !permisos_cal.puede_crear
                                    ? 'Detalle del Evento'
                                    : eventoEditando
                                    ? 'Editar Evento'
                                    : 'Agregar Evento'}
                            </h3>
                            <button
                                onClick={() => setModalAbierto(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Cuerpo Modal */}
                        {eventoDetalle && ['scouting', 'renta', 'compra'].includes(eventoDetalle.origen_tipo) ? (
                            <div className="p-6 space-y-4">
                                <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-2">
                                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#0277bd] text-white">
                                        {eventoDetalle.origen_tipo === 'scouting' && 'Logística · Scouting'}
                                        {eventoDetalle.origen_tipo === 'renta' && 'Renta'}
                                        {eventoDetalle.origen_tipo === 'compra' && 'Compra'}
                                        {eventoDetalle.origen_tipo === 'importacion' && 'Importación'}
                                    </span>
                                    <h4 className="text-base font-extrabold text-gray-900">
                                        {eventoDetalle.titulo}
                                    </h4>
                                    <p className="text-sm text-gray-700 whitespace-pre-line">
                                        {eventoDetalle.resumen || eventoDetalle.mensaje}
                                    </p>
                                    <p className="text-xs font-semibold text-gray-500 pt-1">
                                        Inicio: {eventoDetalle.fecha_inicio?.slice(0, 16).replace('T', ' ')}
                                        {eventoDetalle.fecha_fin
                                            ? ` · Fin: ${eventoDetalle.fecha_fin.slice(0, 16).replace('T', ' ')}`
                                            : ''}
                                    </p>
                                </div>

                                <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                                    <button
                                        type="button"
                                        onClick={() => setModalAbierto(false)}
                                        className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                                    >
                                        Cerrar
                                    </button>
                                    {eventoDetalle.origen_url && (
                                        <a
                                            href={eventoDetalle.origen_url}
                                            className="px-5 py-2 text-sm font-semibold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b]"
                                        >
                                            Ir al evento
                                        </a>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={guardarEvento} className="p-6 space-y-4">
                                {/* Fila 1: Título */}
                                <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2">
                                    <label className="text-sm font-bold text-gray-700 sm:text-right sm:pr-4">
                                        Título
                                    </label>
                                    <div className="sm:col-span-3">
                                        <input
                                            type="text"
                                            disabled={!permisos_cal.puede_crear}
                                            placeholder="Título"
                                            value={data.titulo}
                                            onChange={(e) => setData('titulo', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd] disabled:bg-gray-50"
                                        />
                                        {errors.titulo && (
                                            <p className="text-red-500 text-xs mt-1">{errors.titulo}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Fila 2: Color */}
                                <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2">
                                    <label className="text-sm font-bold text-gray-700 sm:text-right sm:pr-4">
                                        Color
                                    </label>
                                    <div className="sm:col-span-3 flex items-center gap-3">
                                        <select
                                            disabled={!permisos_cal.puede_crear}
                                            value={data.color}
                                            onChange={(e) => setData('color', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd] disabled:bg-gray-50"
                                        >
                                            <option value="">Seleccionar</option>
                                            {COLORES_DISPONIBLES.map((c) => (
                                                <option key={c.valor} value={c.valor}>
                                                    {c.nombre}
                                                </option>
                                            ))}
                                        </select>
                                        <span
                                            className="w-8 h-8 rounded-lg shrink-0 border border-gray-200 shadow-2xs"
                                            style={{ backgroundColor: data.color || '#0277bd' }}
                                        />
                                    </div>
                                </div>

                                {/* Fila 3: Fecha única */}
                                <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2">
                                    <label className="text-sm font-bold text-gray-700 sm:text-right sm:pr-4">
                                        Fecha
                                    </label>
                                    <div className="sm:col-span-3">
                                        <input
                                            type="datetime-local"
                                            disabled={!permisos_cal.puede_crear}
                                            value={data.fecha_inicio}
                                            onChange={(e) => setData('fecha_inicio', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd] disabled:bg-gray-50"
                                        />
                                        {errors.fecha_inicio && (
                                            <p className="text-red-500 text-xs mt-1">{errors.fecha_inicio}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Fila 4: Actividad */}
                                <div className="grid grid-cols-1 sm:grid-cols-4 items-start gap-2">
                                    <label className="text-sm font-bold text-gray-700 sm:text-right sm:pr-4 pt-2">
                                        Actividad
                                    </label>
                                    <div className="sm:col-span-3">
                                        <textarea
                                            rows={3}
                                            disabled={!permisos_cal.puede_crear}
                                            value={data.mensaje}
                                            onChange={(e) => setData('mensaje', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd] disabled:bg-gray-50"
                                        />
                                    </div>
                                </div>

                                {/* Fila 5: Para (Checkboxes múltiples de departamentos) */}
                                <div className="grid grid-cols-1 sm:grid-cols-4 items-start gap-2 pt-1">
                                    <div className="sm:text-right sm:pr-4">
                                        <label className="text-sm font-bold text-gray-700 block">
                                            Para:
                                        </label>
                                        {permisos_cal.puede_crear && (
                                            <button
                                                type="button"
                                                onClick={toggleTodosDeptos}
                                                className="text-[11px] text-[#0277bd] hover:underline font-medium mt-1 inline-flex items-center gap-1"
                                            >
                                                <CheckSquare className="w-3 h-3" />
                                                {data.departamentos.length === departamentos.length ? 'Ninguno' : 'Todos'}
                                            </button>
                                        )}
                                    </div>

                                    <div className="sm:col-span-3">
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-3 gap-y-2.5 pt-1">
                                            {departamentos.map((depto) => (
                                                <label
                                                    key={depto.id}
                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 cursor-pointer select-none"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        disabled={!permisos_cal.puede_crear}
                                                        checked={data.departamentos.includes(depto.id)}
                                                        onChange={() => toggleDepartamento(depto.id)}
                                                        className="rounded border-gray-300 text-[#0277bd] focus:ring-[#0277bd]"
                                                    />
                                                    <span className="truncate" title={depto.nombre}>
                                                        {depto.nombre}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                        {errors.departamentos && (
                                            <p className="text-red-500 text-xs mt-2">
                                                Selecciona al menos un departamento destinatario.
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Botones del Modal */}
                                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                    {eventoEditando && puedeEliminarEvento ? (
                                        <button
                                            type="button"
                                            onClick={eliminarEvento}
                                            className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg"
                                        >
                                            <Trash2 className="w-4 h-4" /> Eliminar
                                        </button>
                                    ) : (
                                        <div />
                                    )}

                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setModalAbierto(false)}
                                            className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                                        >
                                            Cerrar
                                        </button>
                                        {permisos_cal.puede_crear && (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="px-5 py-2 text-sm font-semibold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50"
                                            >
                                                {eventoEditando ? 'Actualizar' : 'Guardar'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}