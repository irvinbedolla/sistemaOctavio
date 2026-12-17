import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import {
    Ship,
    Plus,
    Pencil,
    Trash2,
    FileText,
    Calendar as CalendarIcon,
    Table as TableIcon,
    CheckCircle2,
    X,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const ESTATUS_INFO = {
    en_transito: { label: 'En Tránsito', badge: 'bg-sky-100 text-sky-800' },
    en_aduana: { label: 'En Aduana', badge: 'bg-amber-100 text-amber-800' },
    liberada: { label: 'Liberada', badge: 'bg-indigo-100 text-indigo-800' },
    entregada: { label: 'Entregada', badge: 'bg-emerald-100 text-emerald-800' },
};

export default function ImportacionesIndex({
    importaciones = [],
    comprasInternacionales = [],
    proveedores = [],
    folioSiguiente = 'IMP-0001',
}) {
    const { flash, errors } = usePage().props;
    const [vista, setVista] = useState('tabla'); // 'tabla' | 'calendario'
    const [modalAbierto, setModalAbierto] = useState(false);
    const [editando, setEditando] = useState(null);
    const [procesando, setProcesando] = useState(false);

    const hoy = new Date().toISOString().slice(0, 10);

    const [form, setForm] = useState({
        fecha: hoy,
        compra_id: '',
        pedimento: '',
        fecha_pedimento: '',
        fecha_llegada_estimada: '',
        origen: '',
        equipo_resumen: '',
        compania_flete: '',
        logistica_proveedor_id: '',
        estatus: 'en_transito',
        observaciones: '',
        documento_pedimento: null,
        documento_guia: null,
    });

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
        importaciones,
        [
            'folio',
            'compra_folio',
            'pedimento',
            'proveedor',
            'origen',
            'equipo_resumen',
            'compania_flete',
            'compania_logistica',
        ],
        15
    );

    const abrirNuevo = () => {
        setEditando(null);
        setForm({
            fecha: hoy,
            compra_id: comprasInternacionales[0]?.id ?? '',
            pedimento: '',
            fecha_pedimento: '',
            fecha_llegada_estimada: '',
            origen: comprasInternacionales[0]?.origen ?? '',
            equipo_resumen: comprasInternacionales[0]?.resumen ?? '',
            compania_flete: '',
            logistica_proveedor_id: '',
            estatus: 'en_transito',
            observaciones: '',
            documento_pedimento: null,
            documento_guia: null,
        });
        setModalAbierto(true);
    };

    const abrirEditar = (imp) => {
        setEditando(imp);
        setForm({
            fecha: imp.fecha || hoy,
            compra_id: imp.compra_id || '',
            pedimento: imp.pedimento || '',
            fecha_pedimento: imp.fecha_pedimento || '',
            fecha_llegada_estimada: imp.fecha_llegada_estimada || '',
            origen: imp.origen || '',
            equipo_resumen: imp.equipo_resumen || '',
            compania_flete: imp.compania_flete || '',
            logistica_proveedor_id: imp.logistica_proveedor_id || '',
            estatus: imp.estatus || 'en_transito',
            observaciones: imp.observaciones || '',
            documento_pedimento: null,
            documento_guia: null,
        });
        setModalAbierto(true);
    };

    const alSeleccionarOrden = (compraId) => {
        const oc = comprasInternacionales.find((c) => Number(c.id) === Number(compraId));
        setForm((prev) => ({
            ...prev,
            compra_id: compraId,
            origen: oc?.origen || prev.origen,
            equipo_resumen: oc?.resumen || prev.equipo_resumen,
        }));
    };

    const guardar = (e) => {
        e.preventDefault();
        setProcesando(true);

        const url = editando
            ? route('importaciones.update', editando.id)
            : route('importaciones.store');

        router.post(url, form, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setModalAbierto(false),
            onFinish: () => setProcesando(false),
        });
    };

    const eliminar = (imp) => {
        if (!confirm(`¿Seguro que deseas eliminar la importación ${imp.folio}?`)) return;
        router.delete(route('importaciones.destroy', imp.id), { preserveScroll: true });
    };

    const conteos = {
        total: importaciones.length,
        en_transito: importaciones.filter((i) => i.estatus === 'en_transito').length,
        en_aduana: importaciones.filter((i) => i.estatus === 'en_aduana').length,
        liberadas: importaciones.filter((i) => ['liberada', 'entregada'].includes(i.estatus)).length,
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <Ship className="w-6 h-6 text-[#0277bd]" />
                            Importaciones y Pedimentos
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Seguimiento aduanal de órdenes de compra internacionales, fletes y pedimentos
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5 text-xs">
                            <button
                                type="button"
                                onClick={() => setVista('tabla')}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold ${
                                    vista === 'tabla'
                                        ? 'bg-[#0277bd] text-white'
                                        : 'text-gray-600 hover:bg-gray-50'
                                }`}
                            >
                                <TableIcon className="w-3.5 h-3.5" />
                                Consulta
                            </button>
                            <button
                                type="button"
                                onClick={() => setVista('calendario')}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold ${
                                    vista === 'calendario'
                                        ? 'bg-[#0277bd] text-white'
                                        : 'text-gray-600 hover:bg-gray-50'
                                }`}
                            >
                                <CalendarIcon className="w-3.5 h-3.5" />
                                Cronograma
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={abrirNuevo}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0277bd] text-white text-xs font-bold rounded-lg hover:bg-[#01579b] uppercase shadow-xs"
                        >
                            <Plus className="w-4 h-4" />
                            Registrar Importación
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Importaciones" />

            {flash?.success && (
                <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>{flash.success}</span>
                </div>
            )}

            {/* TARJETAS KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">Total Importaciones</p>
                    <p className="text-2xl font-extrabold text-gray-900 mt-1">{conteos.total}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">En Tránsito</p>
                    <p className="text-2xl font-extrabold text-[#0277bd] mt-1">{conteos.en_transito}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">En Aduana</p>
                    <p className="text-2xl font-extrabold text-amber-600 mt-1">{conteos.en_aduana}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">Liberadas / Entregadas</p>
                    <p className="text-2xl font-extrabold text-emerald-600 mt-1">{conteos.liberadas}</p>
                </div>
            </div>

            {vista === 'tabla' ? (
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="mb-4 pb-3 border-b border-gray-100">
                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar folio, pedimento, proveedor, orden..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-xs">
                            <thead className="bg-[#0277bd] text-white">
                                <tr>
                                    <th className="px-3 py-3 text-left font-bold uppercase">Importación</th>
                                    <th className="px-3 py-3 text-center font-bold uppercase">Fecha</th>
                                    <th className="px-3 py-3 text-center font-bold uppercase">Orden Compra</th>
                                    <th className="px-3 py-3 text-center font-bold uppercase">Pedimento</th>
                                    <th className="px-3 py-3 text-center font-bold uppercase">Fecha Pedimento</th>
                                    <th className="px-3 py-3 text-left font-bold uppercase">Proveedor</th>
                                    <th className="px-3 py-3 text-left font-bold uppercase">Origen</th>
                                    <th className="px-3 py-3 text-left font-bold uppercase">Equipo</th>
                                    <th className="px-3 py-3 text-left font-bold uppercase">Cía. Flete</th>
                                    <th className="px-3 py-3 text-left font-bold uppercase">Cía. Logística</th>
                                    <th className="px-3 py-3 text-center font-bold uppercase">Documentos</th>
                                    <th className="px-3 py-3 text-center font-bold uppercase">Status</th>
                                    <th className="px-3 py-3 text-center font-bold uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginados.length > 0 ? (
                                    paginados.map((imp) => {
                                        const st = ESTATUS_INFO[imp.estatus] || ESTATUS_INFO.en_transito;
                                        return (
                                            <tr key={imp.id} className="hover:bg-sky-50/50">
                                                <td className="px-3 py-3 whitespace-nowrap font-extrabold text-[#0277bd]">
                                                    {imp.folio}
                                                </td>
                                                <td className="px-3 py-3 text-center whitespace-nowrap text-gray-600">
                                                    {imp.fecha}
                                                </td>
                                                <td className="px-3 py-3 text-center whitespace-nowrap font-bold text-gray-900">
                                                    {imp.compra_folio}
                                                </td>
                                                <td className="px-3 py-3 text-center whitespace-nowrap font-mono text-gray-800">
                                                    {imp.pedimento || '-'}
                                                </td>
                                                <td className="px-3 py-3 text-center whitespace-nowrap text-gray-600">
                                                    {imp.fecha_pedimento || '-'}
                                                </td>
                                                <td className="px-3 py-3 font-bold text-gray-900">
                                                    {imp.proveedor}
                                                </td>
                                                <td className="px-3 py-3 text-gray-700">{imp.origen}</td>
                                                <td className="px-3 py-3 text-gray-700 max-w-xs truncate">
                                                    {imp.equipo_resumen || '-'}
                                                </td>
                                                <td className="px-3 py-3 text-gray-700">
                                                    {imp.compania_flete || '-'}
                                                </td>
                                                <td className="px-3 py-3 text-gray-700">
                                                    {imp.compania_logistica}
                                                </td>
                                                <td className="px-3 py-3 text-center whitespace-nowrap">
                                                    <div className="flex items-center justify-center gap-1.5">
                                                        {imp.documento_pedimento_url && (
                                                            <a
                                                                href={imp.documento_pedimento_url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-red-700 rounded text-[11px] font-bold hover:bg-red-100"
                                                                title="Ver Pedimento"
                                                            >
                                                                <FileText className="w-3 h-3" />
                                                                Ped.
                                                            </a>
                                                        )}
                                                        {imp.documento_guia_url && (
                                                            <a
                                                                href={imp.documento_guia_url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-sky-50 text-[#0277bd] rounded text-[11px] font-bold hover:bg-sky-100"
                                                                title="Ver Guía / BL"
                                                            >
                                                                <FileText className="w-3 h-3" />
                                                                Guía
                                                            </a>
                                                        )}
                                                        {!imp.documento_pedimento_url &&
                                                            !imp.documento_guia_url && (
                                                                <span className="text-gray-400">-</span>
                                                            )}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-3 text-center whitespace-nowrap">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${st.badge}`}
                                                    >
                                                        {st.label}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-3 text-center whitespace-nowrap">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => abrirEditar(imp)}
                                                            className="p-1.5 text-[#0277bd] hover:bg-sky-100 rounded-lg"
                                                            title="Editar"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => eliminar(imp)}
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
                                        <td colSpan="13" className="px-4 py-8 text-center text-gray-400">
                                            No hay importaciones registradas.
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
            ) : (
                /* VISTA CRONOGRAMA / CALENDARIO DE ARRIBOS */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
                    <h3 className="text-sm font-extrabold text-gray-800 uppercase">
                        Cronograma de Pedimentos y Llegadas Estimadas
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {importaciones.map((imp) => {
                            const st = ESTATUS_INFO[imp.estatus] || ESTATUS_INFO.en_transito;
                            return (
                                <div
                                    key={imp.id}
                                    className="p-4 rounded-xl border border-gray-200 hover:border-[#0277bd] transition-colors space-y-2 text-xs"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-extrabold text-[#0277bd] text-sm">
                                            {imp.folio} • {imp.compra_folio}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${st.badge}`}>
                                            {st.label}
                                        </span>
                                    </div>
                                    <p className="font-bold text-gray-900">{imp.proveedor}</p>
                                    <p className="text-gray-600">{imp.equipo_resumen || 'Sin descripción'}</p>
                                    <div className="pt-2 border-t border-gray-100 grid grid-cols-2 gap-2 text-[11px] text-gray-600">
                                        <div>
                                            <span className="font-bold block text-gray-400 uppercase">Pedimento</span>
                                            {imp.pedimento || 'Pendiente'} ({imp.fecha_pedimento || '-'})
                                        </div>
                                        <div>
                                            <span className="font-bold block text-gray-400 uppercase">Llegada Est.</span>
                                            {imp.fecha_llegada_estimada || 'Por confirmar'}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* MODAL REGISTRAR / EDITAR IMPORTACIÓN */}
            {modalAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-gray-100 my-8">
                        <div className="flex items-center justify-between border-b pb-3 mb-4">
                            <div>
                                <h3 className="text-lg font-extrabold text-gray-900">
                                    {editando
                                        ? `Editar Importación ${editando.folio}`
                                        : `Registrar Importación (${folioSiguiente})`}
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Vincula una Orden de Compra Internacional con su pedimento y logística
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

                        <form onSubmit={guardar} className="space-y-4 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Fecha Registro *
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={form.fecha}
                                        onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        N° de Orden de Compra Internacional *
                                    </label>
                                    <select
                                        required
                                        value={form.compra_id}
                                        onChange={(e) => alSeleccionarOrden(e.target.value)}
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    >
                                        <option value="">-- Seleccionar Orden Internacional --</option>
                                        {comprasInternacionales.map((oc) => (
                                            <option key={oc.id} value={oc.id}>
                                                {oc.folio} — {oc.proveedor} ({oc.fecha})
                                            </option>
                                        ))}
                                    </select>
                                    {errors.compra_id && (
                                        <p className="text-red-600 mt-1">{errors.compra_id}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        N° de Pedimento
                                    </label>
                                    <input
                                        type="text"
                                        value={form.pedimento}
                                        onChange={(e) => setForm({ ...form, pedimento: e.target.value })}
                                        placeholder="Ej. 26 65 3699 6001234"
                                        className="w-full rounded-lg border-gray-300 text-xs py-2 font-mono"
                                    />
                                </div>

                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Fecha Pedimento
                                    </label>
                                    <input
                                        type="date"
                                        value={form.fecha_pedimento}
                                        onChange={(e) =>
                                            setForm({ ...form, fecha_pedimento: e.target.value })
                                        }
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>

                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Llegada Estimada
                                    </label>
                                    <input
                                        type="date"
                                        value={form.fecha_llegada_estimada}
                                        onChange={(e) =>
                                            setForm({ ...form, fecha_llegada_estimada: e.target.value })
                                        }
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Origen (País / Puerto)
                                    </label>
                                    <input
                                        type="text"
                                        value={form.origen}
                                        onChange={(e) => setForm({ ...form, origen: e.target.value })}
                                        placeholder="Ej. Shenzhen, China / Miami, USA"
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>

                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Equipo / Mercancía
                                    </label>
                                    <input
                                        type="text"
                                        value={form.equipo_resumen}
                                        onChange={(e) =>
                                            setForm({ ...form, equipo_resumen: e.target.value })
                                        }
                                        placeholder="Descripción breve del equipo importado"
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Compañía de Flete
                                    </label>
                                    <input
                                        type="text"
                                        value={form.compania_flete}
                                        onChange={(e) =>
                                            setForm({ ...form, compania_flete: e.target.value })
                                        }
                                        placeholder="Ej. DHL, Maersk, FedEx"
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>

                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Compañía de Logística
                                    </label>
                                    <select
                                        value={form.logistica_proveedor_id}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                logistica_proveedor_id: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    >
                                        <option value="">-- Seleccionar Agencia / Proveedor --</option>
                                        {proveedores.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.nombre}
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
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    >
                                        <option value="en_transito">En Tránsito</option>
                                        <option value="en_aduana">En Aduana</option>
                                        <option value="liberada">Liberada</option>
                                        <option value="entregada">Entregada</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-3 rounded-xl border border-gray-200">
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Adjuntar Pedimento (PDF / Imagen)
                                    </label>
                                    <input
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                documento_pedimento: e.target.files[0] || null,
                                            })
                                        }
                                        className="w-full text-xs text-gray-600"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Adjuntar Guía / Bill of Lading (PDF / Imagen)
                                    </label>
                                    <input
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                documento_guia: e.target.files[0] || null,
                                            })
                                        }
                                        className="w-full text-xs text-gray-600"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-gray-700 uppercase mb-1">
                                    Observaciones
                                </label>
                                <textarea
                                    rows="2"
                                    value={form.observaciones}
                                    onChange={(e) =>
                                        setForm({ ...form, observaciones: e.target.value })
                                    }
                                    className="w-full rounded-lg border-gray-300 text-xs"
                                />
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
                                    {procesando ? 'Guardando...' : 'Guardar Importación'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}