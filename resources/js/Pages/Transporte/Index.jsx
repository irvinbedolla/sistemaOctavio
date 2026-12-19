import React, { useState, useEffect, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import {
    Truck,
    Plus,
    Pencil,
    Trash2,
    X,
    FileText,
    Calendar,
    Wrench,
    MapPin,
    Package,
    ClipboardList,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const badgeMantenimiento = (estatus) => {
    const mapa = {
        Realizado: 'bg-emerald-100 text-emerald-800',
        Cancelado: 'bg-red-100 text-red-800',
        Programado: 'bg-amber-100 text-amber-800',
    };
    return mapa[estatus] || 'bg-gray-100 text-gray-700';
};

const TABS = [
    { key: 'vehiculos', label: 'Vehículos', icon: Truck },
    { key: 'inventario', label: 'Inventario Unidad', icon: Package },
    { key: 'accesorios', label: 'Accesorios', icon: Wrench },
    { key: 'bitacora', label: 'Bitácora', icon: ClipboardList },
    { key: 'mantenimiento', label: 'Mantenimiento', icon: Calendar },
    { key: 'bitacora_destino', label: 'Bitácora Destino', icon: MapPin },
];

export default function Index({
    tabInicial = 'vehiculos',
    vehiculos = [],
    inventarios = [],
    accesorios = [],
    bitacoras = [],
    mantenimientos = [],
    bitacoraDestinos = [],
    usuarios = [],
}) {
    const [tab, setTab] = useState(tabInicial || 'vehiculos');
    const [modalOpen, setModalOpen] = useState(false);
    const [editando, setEditando] = useState(null);

    useEffect(() => {
        if (tabInicial) setTab(tabInicial);
    }, [tabInicial]);

    const labelVehiculo = (v) =>
        v ? [v.pla_tra, v.mar_tra, v.mod_tra].filter(Boolean).join(' · ') || `Unidad #${v.id}` : '-';

    // --- Formularios ---
    const formVeh = useForm({
        pro_tra: '', mar_tra: '', mod_tra: '', ano_tra: '', pla_tra: '', vei_tra: '',
        ser_tra: '', mot_tra: '', cil_tra: '', ejes_tra: '', tras_tra: '', cap_tra: '', dim_tra: '',
        pro_caja: '', mar_caja: '', mod_caja: '', ano_caja: '', pla_caja: '', vei_caja: '',
        ser_caja: '', mot_caja: '', cil_caja: '', ejes_caja: '', tras_caja: '', cap_caja: '', dim_caja: '',
        pro_ram: '', mar_ram: '', mod_ram: '', ano_ram: '', pla_ram: '', vei_ram: '',
        ser_ram: '', mot_ram: '', cil_ram: '', ejes_ram: '', tras_ram: '', cap_ram: '', dim_ram: '',
        tarjeta_circulacion: null, factura: null, poliza_seguro: null, doc_notas: '', notas: '',
    });

    const formInv = useForm({
        vehiculo_id: '', herramienta_equipo: '', estado_fisico: '', cantidad: 1,
        marca: '', modelo: '', num_serie: '', notas: '',
    });

    const formAcc = useForm({
        vehiculo_id: '', tipo_accesorio: '', marca: '', estado_fisico: '', notas: '',
    });

    const formBit = useForm({
        vehiculo_id: '', user_id: '',
        fecha_ini_s: '', kilometraje_ini_s: '', combustible_ini_s: '',
        origen_ini: '', destino_ini: '', paradas_ini: '',
        fecha_ini_l: '', kilometraje_ini_l: '', combustible_ini_l: '',
        notas: '',
    });

    const formMant = useForm({
        vehiculo_id: '', user_id: '', tipo: '', proveedor: '', actividad: '',
        fecha_inicio: new Date().toISOString().split('T')[0],
        hora_inicio: '09:00',
        fecha_fin: new Date().toISOString().split('T')[0],
        hora_fin: '18:00',
        costo: '', estatus: 'Programado', notas: '',
    });

    const formDest = useForm({
        vehiculo_id: '', user_id: '', destino: '', ruta: '', casetas: '',
        costo: '', paradas: '', kilometraje: '', tiempo_estimado: '',
        fecha: new Date().toISOString().split('T')[0], estatus: 'Activo', notas: '',
    });

    // --- Datos procesados para búsqueda ---
    const vehProc = useMemo(() => vehiculos.map((v) => ({ ...v, placa: v.pla_tra || '' })), [vehiculos]);
    const invProc = useMemo(() => inventarios.map((i) => ({ ...i, unidadTexto: labelVehiculo(i.vehiculo) })), [inventarios]);
    const accProc = useMemo(() => accesorios.map((a) => ({ ...a, unidadTexto: labelVehiculo(a.vehiculo) })), [accesorios]);
    const bitProc = useMemo(() => bitacoras.map((b) => ({ ...b, unidadTexto: labelVehiculo(b.vehiculo), choferTexto: b.chofer?.name || '-' })), [bitacoras]);
    const mantProc = useMemo(() => mantenimientos.map((m) => ({ ...m, unidadTexto: labelVehiculo(m.vehiculo) })), [mantenimientos]);
    const destProc = useMemo(() => bitacoraDestinos.map((d) => ({ ...d, unidadTexto: labelVehiculo(d.vehiculo) })), [bitacoraDestinos]);

    const pagVeh = useClientPagination(vehProc, ['pla_tra', 'mar_tra', 'mod_tra', 'pro_tra'], 15);
    const pagInv = useClientPagination(invProc, ['unidadTexto', 'herramienta_equipo', 'marca', 'modelo', 'num_serie'], 15);
    const pagAcc = useClientPagination(accProc, ['unidadTexto', 'tipo_accesorio', 'marca', 'estado_fisico'], 15);
    const pagBit = useClientPagination(bitProc, ['unidadTexto', 'choferTexto', 'origen_ini', 'destino_ini'], 15);
    const pagMant = useClientPagination(mantProc, ['unidadTexto', 'tipo', 'proveedor', 'actividad', 'estatus'], 15);
    const pagDest = useClientPagination(destProc, ['unidadTexto', 'destino', 'ruta', 'casetas'], 15);

    const abrirNuevo = () => {
        setEditando(null);
        const hoy = new Date().toISOString().split('T')[0];
        if (tab === 'vehiculos') { formVeh.reset(); formVeh.clearErrors(); }
        if (tab === 'inventario') { formInv.reset(); formInv.clearErrors(); }
        if (tab === 'accesorios') { formAcc.reset(); formAcc.clearErrors(); }
        if (tab === 'bitacora') { formBit.reset(); formBit.clearErrors(); }
        if (tab === 'mantenimiento') {
            formMant.clearErrors();
            formMant.setData({
                vehiculo_id: '', user_id: '', tipo: '', proveedor: '', actividad: '',
                fecha_inicio: hoy, hora_inicio: '09:00', fecha_fin: hoy, hora_fin: '18:00',
                costo: '', estatus: 'Programado', notas: '',
            });
        }
        if (tab === 'bitacora_destino') {
            formDest.clearErrors();
            formDest.setData({
                vehiculo_id: '', user_id: '', destino: '', ruta: '', casetas: '',
                costo: '', paradas: '', kilometraje: '', tiempo_estimado: '',
                fecha: hoy, estatus: 'Activo', notas: '',
            });
        }
        setModalOpen(true);
    };

    const abrirEditar = (item) => {
        setEditando(item);
        if (tab === 'vehiculos') {
            formVeh.clearErrors();
            formVeh.setData({
                ...formVeh.data,
                ...Object.fromEntries(
                    Object.keys(formVeh.data).map((k) => [
                        k,
                        ['tarjeta_circulacion', 'factura', 'poliza_seguro'].includes(k)
                            ? null
                            : item[k] ?? '',
                    ])
                ),
                tarjeta_circulacion: null, factura: null, poliza_seguro: null,
            });
        }
        if (tab === 'inventario') {
            formInv.clearErrors();
            formInv.setData({
                vehiculo_id: item.vehiculo_id || '', herramienta_equipo: item.herramienta_equipo || '',
                estado_fisico: item.estado_fisico || '', cantidad: item.cantidad || 1,
                marca: item.marca || '', modelo: item.modelo || '', num_serie: item.num_serie || '', notas: item.notas || '',
            });
        }
        if (tab === 'accesorios') {
            formAcc.clearErrors();
            formAcc.setData({
                vehiculo_id: item.vehiculo_id || '', tipo_accesorio: item.tipo_accesorio || '',
                marca: item.marca || '', estado_fisico: item.estado_fisico || '', notas: item.notas || '',
            });
        }
        if (tab === 'bitacora') {
            formBit.clearErrors();
            formBit.setData({
                vehiculo_id: item.vehiculo_id || '', user_id: item.user_id || '',
                fecha_ini_s: item.fecha_ini_s ? String(item.fecha_ini_s).slice(0, 16).replace(' ', 'T') : '',
                kilometraje_ini_s: item.kilometraje_ini_s || '', combustible_ini_s: item.combustible_ini_s || '',
                origen_ini: item.origen_ini || '', destino_ini: item.destino_ini || '', paradas_ini: item.paradas_ini || '',
                fecha_ini_l: item.fecha_ini_l ? String(item.fecha_ini_l).slice(0, 16).replace(' ', 'T') : '',
                kilometraje_ini_l: item.kilometraje_ini_l || '', combustible_ini_l: item.combustible_ini_l || '',
                notas: item.notas || '',
            });
        }
        if (tab === 'mantenimiento') {
            formMant.clearErrors();
            formMant.setData({
                vehiculo_id: item.vehiculo_id || '', user_id: item.user_id || '',
                tipo: item.tipo || '', proveedor: item.proveedor || '', actividad: item.actividad || '',
                fecha_inicio: item.fecha_inicio ? String(item.fecha_inicio).slice(0, 10) : '',
                hora_inicio: item.hora_inicio ? String(item.hora_inicio).slice(0, 5) : '09:00',
                fecha_fin: item.fecha_fin ? String(item.fecha_fin).slice(0, 10) : '',
                hora_fin: item.hora_fin ? String(item.hora_fin).slice(0, 5) : '18:00',
                costo: item.costo ?? '', estatus: item.estatus || 'Programado', notas: item.notas || '',
            });
        }
        if (tab === 'bitacora_destino') {
            formDest.clearErrors();
            formDest.setData({
                vehiculo_id: item.vehiculo_id || '', user_id: item.user_id || '',
                destino: item.destino || '', ruta: item.ruta || '', casetas: item.casetas || '',
                costo: item.costo ?? '', paradas: item.paradas || '', kilometraje: item.kilometraje || '',
                tiempo_estimado: item.tiempo_estimado || '',
                fecha: item.fecha ? String(item.fecha).slice(0, 10) : '',
                estatus: item.estatus || 'Activo', notas: item.notas || '',
            });
        }
        setModalOpen(true);
    };

    const cerrarModal = () => {
        setModalOpen(false);
        setEditando(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const opts = { onSuccess: cerrarModal };

        if (tab === 'vehiculos') {
            if (editando) {
                router.post(route('transporte.vehiculos.update', editando.id), { ...formVeh.data }, { forceFormData: true, onSuccess: cerrarModal });
            } else {
                formVeh.post(route('transporte.vehiculos.store'), { forceFormData: true, onSuccess: cerrarModal });
            }
        } else if (tab === 'inventario') {
            editando ? formInv.put(route('transporte.inventarios.update', editando.id), opts) : formInv.post(route('transporte.inventarios.store'), opts);
        } else if (tab === 'accesorios') {
            editando ? formAcc.put(route('transporte.accesorios.update', editando.id), opts) : formAcc.post(route('transporte.accesorios.store'), opts);
        } else if (tab === 'bitacora') {
            editando ? formBit.put(route('transporte.bitacoras.update', editando.id), opts) : formBit.post(route('transporte.bitacoras.store'), opts);
        } else if (tab === 'mantenimiento') {
            editando ? formMant.put(route('transporte.mantenimientos.update', editando.id), opts) : formMant.post(route('transporte.mantenimientos.store'), opts);
        } else if (tab === 'bitacora_destino') {
            editando ? formDest.put(route('transporte.bitacora_destinos.update', editando.id), opts) : formDest.post(route('transporte.bitacora_destinos.store'), opts);
        }
    };

    const tabActualLabel = TABS.find((t) => t.key === tab)?.label || 'Transporte';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <Truck className="w-6 h-6 text-[#0277bd]" />
                        Transporte · {tabActualLabel}
                    </h2>
                    <button
                        type="button"
                        onClick={abrirNuevo}
                        className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        Agregar
                    </button>
                </div>
            }
        >
            <Head title={`Transporte - ${tabActualLabel}`} />

            {/* PESTAÑAS */}
            <div className="flex flex-wrap gap-2 mb-4 border-b border-gray-200">
                {TABS.map((t) => {
                    const Icon = t.icon;
                    return (
                        <button
                            key={t.key}
                            onClick={() => setTab(t.key)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                                tab === t.key
                                    ? 'border-[#0277bd] text-[#0277bd]'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <Icon className="w-4 h-4" />
                            {t.label}
                        </button>
                    );
                })}
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                {/* TAB 1: VEHÍCULOS + DOCUMENTACIÓN */}
                {tab === 'vehiculos' && (
                    <>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">Vehículos ({pagVeh.filtrados.length})</h3>
                            <TableToolbar busqueda={pagVeh.busqueda} setBusqueda={pagVeh.setBusqueda} porPagina={pagVeh.porPagina} setPorPagina={pagVeh.setPorPagina} placeholder="Buscar placa, marca, modelo..." />
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Placa / Unidad</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Marca / Modelo / Año</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Propietario</th>
                                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Documentos</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {pagVeh.paginados.map((v) => (
                                        <tr key={v.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 font-bold text-sm text-[#0277bd]">{v.pla_tra || `Unidad #${v.id}`}</td>
                                            <td className="px-4 py-3 text-sm text-gray-800">{[v.mar_tra, v.mod_tra, v.ano_tra].filter(Boolean).join(' ') || '-'}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{v.pro_tra || '-'}</td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap">
                                                <div className="inline-flex gap-1">
                                                    {v.tarjeta_circulacion_path && <a href={`/storage/${v.tarjeta_circulacion_path}`} target="_blank" rel="noreferrer" title="Tarjeta de Circulación" className="p-1 bg-sky-50 text-sky-700 rounded"><FileText className="w-3.5 h-3.5" /></a>}
                                                    {v.factura_path && <a href={`/storage/${v.factura_path}`} target="_blank" rel="noreferrer" title="Factura" className="p-1 bg-emerald-50 text-emerald-700 rounded"><FileText className="w-3.5 h-3.5" /></a>}
                                                    {v.poliza_seguro_path && <a href={`/storage/${v.poliza_seguro_path}`} target="_blank" rel="noreferrer" title="Póliza de Seguro" className="p-1 bg-amber-50 text-amber-700 rounded"><FileText className="w-3.5 h-3.5" /></a>}
                                                    {!v.tarjeta_circulacion_path && !v.factura_path && !v.poliza_seguro_path && <span className="text-xs text-gray-400">-</span>}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                <button onClick={() => abrirEditar(v)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                                                <button onClick={() => confirm('¿Eliminar vehículo?') && router.delete(route('transporte.vehiculos.destroy', v.id))} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    ))}
                                    {pagVeh.paginados.length === 0 && <tr><td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-400">Sin vehículos registrados.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                        <TablePaginationFooter totalFiltrados={pagVeh.filtrados.length} indiceInicio={pagVeh.indiceInicio} porPagina={pagVeh.porPagina} paginaActual={pagVeh.paginaActual} totalPaginas={pagVeh.totalPaginas} setPaginaActual={pagVeh.setPaginaActual} />
                    </>
                )}

                {/* TAB 2: INVENTARIO UNIDAD */}
                {tab === 'inventario' && (
                    <>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">Inventario Unidad ({pagInv.filtrados.length})</h3>
                            <TableToolbar busqueda={pagInv.busqueda} setBusqueda={pagInv.setBusqueda} porPagina={pagInv.porPagina} setPorPagina={pagInv.setPorPagina} placeholder="Buscar herramienta, serie, unidad..." />
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Unidad</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Herramienta / Equipo</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Estado Físico</th>
                                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Cant.</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Marca / Modelo / Serie</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {pagInv.paginados.map((i) => (
                                        <tr key={i.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-xs font-semibold text-[#0277bd]">{i.unidadTexto}</td>
                                            <td className="px-4 py-3 text-sm font-bold text-gray-900">{i.herramienta_equipo}</td>
                                            <td className="px-4 py-3 text-xs text-gray-700">{i.estado_fisico || '-'}</td>
                                            <td className="px-4 py-3 text-center text-sm font-bold">{i.cantidad}</td>
                                            <td className="px-4 py-3 text-xs text-gray-600">{[i.marca, i.modelo, i.num_serie].filter(Boolean).join(' · ') || '-'}</td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                <button onClick={() => abrirEditar(i)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                                                <button onClick={() => confirm('¿Eliminar registro?') && router.delete(route('transporte.inventarios.destroy', i.id))} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    ))}
                                    {pagInv.paginados.length === 0 && <tr><td colSpan="6" className="px-4 py-8 text-center text-sm text-gray-400">Sin inventario registrado.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                        <TablePaginationFooter totalFiltrados={pagInv.filtrados.length} indiceInicio={pagInv.indiceInicio} porPagina={pagInv.porPagina} paginaActual={pagInv.paginaActual} totalPaginas={pagInv.totalPaginas} setPaginaActual={pagInv.setPaginaActual} />
                    </>
                )}

                {/* TAB 3: ACCESORIOS */}
                {tab === 'accesorios' && (
                    <>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">Accesorios ({pagAcc.filtrados.length})</h3>
                            <TableToolbar busqueda={pagAcc.busqueda} setBusqueda={pagAcc.setBusqueda} porPagina={pagAcc.porPagina} setPorPagina={pagAcc.setPorPagina} placeholder="Buscar accesorio, marca, unidad..." />
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Unidad</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Tipo de Accesorio</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Marca</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Estado Físico</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Notas</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {pagAcc.paginados.map((a) => (
                                        <tr key={a.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-xs font-semibold text-[#0277bd]">{a.unidadTexto}</td>
                                            <td className="px-4 py-3 text-sm font-bold text-gray-900">{a.tipo_accesorio}</td>
                                            <td className="px-4 py-3 text-sm text-gray-700">{a.marca || '-'}</td>
                                            <td className="px-4 py-3 text-xs text-gray-700">{a.estado_fisico || '-'}</td>
                                            <td className="px-4 py-3 text-xs text-gray-500">{a.notas || '-'}</td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                <button onClick={() => abrirEditar(a)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                                                <button onClick={() => confirm('¿Eliminar accesorio?') && router.delete(route('transporte.accesorios.destroy', a.id))} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    ))}
                                    {pagAcc.paginados.length === 0 && <tr><td colSpan="6" className="px-4 py-8 text-center text-sm text-gray-400">Sin accesorios registrados.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                        <TablePaginationFooter totalFiltrados={pagAcc.filtrados.length} indiceInicio={pagAcc.indiceInicio} porPagina={pagAcc.porPagina} paginaActual={pagAcc.paginaActual} totalPaginas={pagAcc.totalPaginas} setPaginaActual={pagAcc.setPaginaActual} />
                    </>
                )}

                {/* TAB 4: BITÁCORA */}
                {tab === 'bitacora' && (
                    <>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">Bitácora ({pagBit.filtrados.length})</h3>
                            <TableToolbar busqueda={pagBit.busqueda} setBusqueda={pagBit.setBusqueda} porPagina={pagBit.porPagina} setPorPagina={pagBit.setPorPagina} placeholder="Buscar unidad, chofer, destino..." />
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Unidad / Chofer</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Origen → Destino</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Salida / Llegada</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Km / Comb.</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {pagBit.paginados.map((b) => (
                                        <tr key={b.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3">
                                                <div className="text-xs font-bold text-[#0277bd]">{b.unidadTexto}</div>
                                                <div className="text-xs text-gray-600">{b.choferTexto}</div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-800">{b.origen_ini || '-'} → {b.destino_ini || '-'}</td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                <div>S: {b.fecha_ini_s ? String(b.fecha_ini_s).slice(0, 16) : '-'}</div>
                                                <div>L: {b.fecha_ini_l ? String(b.fecha_ini_l).slice(0, 16) : '-'}</div>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                <div>Km: {b.kilometraje_ini_s || '-'} / {b.kilometraje_ini_l || '-'}</div>
                                                <div>Comb: {b.combustible_ini_s || '-'} / {b.combustible_ini_l || '-'}</div>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                <button onClick={() => abrirEditar(b)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                                                <button onClick={() => confirm('¿Eliminar bitácora?') && router.delete(route('transporte.bitacoras.destroy', b.id))} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    ))}
                                    {pagBit.paginados.length === 0 && <tr><td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-400">Sin bitácoras registradas.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                        <TablePaginationFooter totalFiltrados={pagBit.filtrados.length} indiceInicio={pagBit.indiceInicio} porPagina={pagBit.porPagina} paginaActual={pagBit.paginaActual} totalPaginas={pagBit.totalPaginas} setPaginaActual={pagBit.setPaginaActual} />
                    </>
                )}

                {/* TAB 5: MANTENIMIENTO TRANSPORTE */}
                {tab === 'mantenimiento' && (
                    <>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">Mantenimiento Transporte ({pagMant.filtrados.length})</h3>
                            <TableToolbar busqueda={pagMant.busqueda} setBusqueda={pagMant.setBusqueda} porPagina={pagMant.porPagina} setPorPagina={pagMant.setPorPagina} placeholder="Buscar unidad, tipo, proveedor..." />
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Unidad</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Tipo / Actividad</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Proveedor</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Inicio / Final</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Costo</th>
                                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Estatus</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {pagMant.paginados.map((m) => (
                                        <tr key={m.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-xs font-bold text-[#0277bd]">{m.unidadTexto}</td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-bold text-gray-900 flex items-center gap-1">
                                                    {m.tipo || 'Mantenimiento'}
                                                    {m.estatus !== 'Cancelado' && <Calendar className="w-3.5 h-3.5 text-emerald-600" title="En calendario" />}
                                                </div>
                                                <div className="text-xs text-gray-600">{m.actividad}</div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700">{m.proveedor || '-'}</td>
                                            <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">
                                                <div>Ini: {m.fecha_inicio ? String(m.fecha_inicio).slice(0, 10) : '-'} {m.hora_inicio ? String(m.hora_inicio).slice(0, 5) : ''}</div>
                                                <div>Fin: {m.fecha_fin ? String(m.fecha_fin).slice(0, 10) : '-'} {m.hora_fin ? String(m.hora_fin).slice(0, 5) : ''}</div>
                                            </td>
                                            <td className="px-4 py-3 text-right text-sm font-bold text-emerald-700 whitespace-nowrap">
                                                ${Number(m.costo || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${badgeMantenimiento(m.estatus)}`}>{m.estatus}</span>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                <button onClick={() => abrirEditar(m)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                                                <button onClick={() => confirm('¿Eliminar mantenimiento y evento del calendario?') && router.delete(route('transporte.mantenimientos.destroy', m.id))} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    ))}
                                    {pagMant.paginados.length === 0 && <tr><td colSpan="7" className="px-4 py-8 text-center text-sm text-gray-400">Sin mantenimientos registrados.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                        <TablePaginationFooter totalFiltrados={pagMant.filtrados.length} indiceInicio={pagMant.indiceInicio} porPagina={pagMant.porPagina} paginaActual={pagMant.paginaActual} totalPaginas={pagMant.totalPaginas} setPaginaActual={pagMant.setPaginaActual} />
                    </>
                )}

                {/* TAB 6: BITÁCORA DESTINO */}
                {tab === 'bitacora_destino' && (
                    <>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">Bitácora de Destino ({pagDest.filtrados.length})</h3>
                            <TableToolbar busqueda={pagDest.busqueda} setBusqueda={pagDest.setBusqueda} porPagina={pagDest.porPagina} setPorPagina={pagDest.setPorPagina} placeholder="Buscar unidad, destino, ruta..." />
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Unidad</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Destino / Ruta</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Casetas / Paradas</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Costo</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Km / Tiempo Est.</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {pagDest.paginados.map((d) => (
                                        <tr key={d.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-xs font-bold text-[#0277bd]">{d.unidadTexto}</td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-bold text-gray-900">{d.destino}</div>
                                                <div className="text-xs text-gray-500">{d.ruta || '-'}</div>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                <div>Casetas: {d.casetas || '-'}</div>
                                                <div>Paradas: {d.paradas || '-'}</div>
                                            </td>
                                            <td className="px-4 py-3 text-right text-sm font-bold text-emerald-700 whitespace-nowrap">
                                                {d.costo != null ? `$${Number(d.costo).toLocaleString('es-MX', { minimumFractionDigits: 2 })}` : '-'}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                <div>Km: {d.kilometraje || '-'}</div>
                                                <div>Est.: {d.tiempo_estimado || '-'}</div>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                <button onClick={() => abrirEditar(d)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                                                <button onClick={() => confirm('¿Eliminar registro?') && router.delete(route('transporte.bitacora_destinos.destroy', d.id))} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    ))}
                                    {pagDest.paginados.length === 0 && <tr><td colSpan="6" className="px-4 py-8 text-center text-sm text-gray-400">Sin destinos registrados.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                        <TablePaginationFooter totalFiltrados={pagDest.filtrados.length} indiceInicio={pagDest.indiceInicio} porPagina={pagDest.porPagina} paginaActual={pagDest.paginaActual} totalPaginas={pagDest.totalPaginas} setPaginaActual={pagDest.setPaginaActual} />
                    </>
                )}
            </div>

            {/* MODAL DINÁMICO */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">
                                {editando ? `Editar en ${tabActualLabel}` : `Nuevo en ${tabActualLabel}`}
                            </h3>
                            <button onClick={cerrarModal} className="p-1 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* FORM VEHÍCULOS + DOCUMENTACIÓN */}
                            {tab === 'vehiculos' && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div><label className="block text-xs font-bold uppercase text-gray-700">Placa *</label><input type="text" value={formVeh.data.pla_tra} onChange={(e) => formVeh.setData('pla_tra', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                        <div><label className="block text-xs font-bold uppercase text-gray-700">Marca</label><input type="text" value={formVeh.data.mar_tra} onChange={(e) => formVeh.setData('mar_tra', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                        <div><label className="block text-xs font-bold uppercase text-gray-700">Modelo</label><input type="text" value={formVeh.data.mod_tra} onChange={(e) => formVeh.setData('mod_tra', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                        <div><label className="block text-xs font-bold uppercase text-gray-700">Propietario</label><input type="text" value={formVeh.data.pro_tra} onChange={(e) => formVeh.setData('pro_tra', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                        <div><label className="block text-xs font-bold uppercase text-gray-700">Año</label><input type="text" value={formVeh.data.ano_tra} onChange={(e) => formVeh.setData('ano_tra', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                        <div><label className="block text-xs font-bold uppercase text-gray-700"># Serie</label><input type="text" value={formVeh.data.ser_tra} onChange={(e) => formVeh.setData('ser_tra', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    </div>
                                    <div className="bg-sky-50/60 border border-sky-200 rounded-lg p-3">
                                        <p className="text-xs font-bold text-[#01579b] uppercase mb-2">Documentación Vehicular</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <div><label className="block text-xs font-semibold text-gray-700">Tarjeta Circulación</label><input type="file" onChange={(e) => formVeh.setData('tarjeta_circulacion', e.target.files[0])} className="mt-1 block w-full text-xs" /></div>
                                            <div><label className="block text-xs font-semibold text-gray-700">Factura</label><input type="file" onChange={(e) => formVeh.setData('factura', e.target.files[0])} className="mt-1 block w-full text-xs" /></div>
                                            <div><label className="block text-xs font-semibold text-gray-700">Póliza de Seguro</label><input type="file" onChange={(e) => formVeh.setData('poliza_seguro', e.target.files[0])} className="mt-1 block w-full text-xs" /></div>
                                        </div>
                                    </div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Notas</label><textarea rows="2" value={formVeh.data.notas} onChange={(e) => formVeh.setData('notas', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                </div>
                            )}

                            {/* FORM INVENTARIO */}
                            {tab === 'inventario' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Unidad</label><select value={formInv.data.vehiculo_id} onChange={(e) => formInv.setData('vehiculo_id', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm"><option value="">-- Seleccione --</option>{vehiculos.map((v) => <option key={v.id} value={v.id}>{labelVehiculo(v)}</option>)}</select></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Herramienta / Equipo *</label><input type="text" value={formInv.data.herramienta_equipo} onChange={(e) => formInv.setData('herramienta_equipo', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Estado Físico</label><input type="text" value={formInv.data.estado_fisico} onChange={(e) => formInv.setData('estado_fisico', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Cantidad</label><input type="number" min="1" value={formInv.data.cantidad} onChange={(e) => formInv.setData('cantidad', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Marca</label><input type="text" value={formInv.data.marca} onChange={(e) => formInv.setData('marca', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Modelo</label><input type="text" value={formInv.data.modelo} onChange={(e) => formInv.setData('modelo', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div className="sm:col-span-2"><label className="block text-xs font-bold uppercase text-gray-700"># Serie</label><input type="text" value={formInv.data.num_serie} onChange={(e) => formInv.setData('num_serie', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div className="sm:col-span-2"><label className="block text-xs font-bold uppercase text-gray-700">Notas</label><textarea rows="2" value={formInv.data.notas} onChange={(e) => formInv.setData('notas', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                </div>
                            )}

                            {/* FORM ACCESORIOS */}
                            {tab === 'accesorios' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Unidad</label><select value={formAcc.data.vehiculo_id} onChange={(e) => formAcc.setData('vehiculo_id', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm"><option value="">-- Seleccione --</option>{vehiculos.map((v) => <option key={v.id} value={v.id}>{labelVehiculo(v)}</option>)}</select></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Tipo de Accesorio *</label><input type="text" value={formAcc.data.tipo_accesorio} onChange={(e) => formAcc.setData('tipo_accesorio', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Marca</label><input type="text" value={formAcc.data.marca} onChange={(e) => formAcc.setData('marca', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Estado Físico</label><input type="text" value={formAcc.data.estado_fisico} onChange={(e) => formAcc.setData('estado_fisico', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div className="sm:col-span-2"><label className="block text-xs font-bold uppercase text-gray-700">Notas</label><textarea rows="2" value={formAcc.data.notas} onChange={(e) => formAcc.setData('notas', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                </div>
                            )}

                            {/* FORM BITÁCORA */}
                            {tab === 'bitacora' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Unidad</label><select value={formBit.data.vehiculo_id} onChange={(e) => formBit.setData('vehiculo_id', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm"><option value="">-- Seleccione --</option>{vehiculos.map((v) => <option key={v.id} value={v.id}>{labelVehiculo(v)}</option>)}</select></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Chofer</label><select value={formBit.data.user_id} onChange={(e) => formBit.setData('user_id', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm"><option value="">-- Seleccione --</option>{usuarios.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Fecha/Hora Salida</label><input type="datetime-local" value={formBit.data.fecha_ini_s} onChange={(e) => formBit.setData('fecha_ini_s', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Fecha/Hora Llegada</label><input type="datetime-local" value={formBit.data.fecha_ini_l} onChange={(e) => formBit.setData('fecha_ini_l', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Origen</label><input type="text" value={formBit.data.origen_ini} onChange={(e) => formBit.setData('origen_ini', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Destino</label><input type="text" value={formBit.data.destino_ini} onChange={(e) => formBit.setData('destino_ini', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Km Salida / Llegada</label><div className="flex gap-2 mt-1"><input type="text" placeholder="Salida" value={formBit.data.kilometraje_ini_s} onChange={(e) => formBit.setData('kilometraje_ini_s', e.target.value)} className="w-1/2 rounded-lg border-gray-300 text-sm" /><input type="text" placeholder="Llegada" value={formBit.data.kilometraje_ini_l} onChange={(e) => formBit.setData('kilometraje_ini_l', e.target.value)} className="w-1/2 rounded-lg border-gray-300 text-sm" /></div></div>
                                    <div><label className="block text-xs font-bold uppercase text-gray-700">Combustible Salida / Llegada</label><div className="flex gap-2 mt-1"><input type="text" placeholder="Salida" value={formBit.data.combustible_ini_s} onChange={(e) => formBit.setData('combustible_ini_s', e.target.value)} className="w-1/2 rounded-lg border-gray-300 text-sm" /><input type="text" placeholder="Llegada" value={formBit.data.combustible_ini_l} onChange={(e) => formBit.setData('combustible_ini_l', e.target.value)} className="w-1/2 rounded-lg border-gray-300 text-sm" /></div></div>
                                    <div className="sm:col-span-2"><label className="block text-xs font-bold uppercase text-gray-700">Paradas Programadas</label><input type="text" value={formBit.data.paradas_ini} onChange={(e) => formBit.setData('paradas_ini', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                    <div className="sm:col-span-2"><label className="block text-xs font-bold uppercase text-gray-700">Notas</label><textarea rows="2" value={formBit.data.notas} onChange={(e) => formBit.setData('notas', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" /></div>
                                </div>
                            )}

                            {/* FORM MANTENIMIENTO TRANSPORTE */}
                            {tab === 'mantenimiento' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Unidad</label>
                                        <select value={formMant.data.vehiculo_id} onChange={(e) => formMant.setData('vehiculo_id', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm">
                                            <option value="">-- Seleccione --</option>
                                            {vehiculos.map((v) => <option key={v.id} value={v.id}>{labelVehiculo(v)}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Tipo de Mantenimiento</label>
                                        <input type="text" value={formMant.data.tipo} onChange={(e) => formMant.setData('tipo', e.target.value)} placeholder="Ej: Cambio de aceite, Afinación" className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Proveedor</label>
                                        <input type="text" value={formMant.data.proveedor} onChange={(e) => formMant.setData('proveedor', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Estatus</label>
                                        <select value={formMant.data.estatus} onChange={(e) => formMant.setData('estatus', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm">
                                            <option value="Programado">Programado</option>
                                            <option value="Realizado">Realizado</option>
                                            <option value="Cancelado">Cancelado</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Costo ($)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            placeholder="0.00"
                                            value={formMant.data.costo}
                                            onChange={(e) => formMant.setData('costo', e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                        />
                                        {formMant.errors.costo && (
                                            <p className="text-red-500 text-xs mt-1">{formMant.errors.costo}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Actividad *</label>
                                        <input type="text" value={formMant.data.actividad} onChange={(e) => formMant.setData('actividad', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                        {formMant.errors.actividad && <p className="text-red-500 text-xs mt-1">{formMant.errors.actividad}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Fecha/Hora de Inicio *</label>
                                        <div className="flex gap-2 mt-1">
                                            <input type="date" value={formMant.data.fecha_inicio} onChange={(e) => formMant.setData('fecha_inicio', e.target.value)} className="w-3/5 rounded-lg border-gray-300 text-sm" />
                                            <input type="time" value={formMant.data.hora_inicio} onChange={(e) => formMant.setData('hora_inicio', e.target.value)} className="w-2/5 rounded-lg border-gray-300 text-sm" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Fecha/Hora Final</label>
                                        <div className="flex gap-2 mt-1">
                                            <input type="date" value={formMant.data.fecha_fin} onChange={(e) => formMant.setData('fecha_fin', e.target.value)} className="w-3/5 rounded-lg border-gray-300 text-sm" />
                                            <input type="time" value={formMant.data.hora_fin} onChange={(e) => formMant.setData('hora_fin', e.target.value)} className="w-2/5 rounded-lg border-gray-300 text-sm" />
                                        </div>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-bold uppercase text-gray-700">Notas</label>
                                        <textarea rows="2" value={formMant.data.notas} onChange={(e) => formMant.setData('notas', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                    </div>
                                </div>
                            )}

                            {/* FORM BITÁCORA DE DESTINO */}
                            {tab === 'bitacora_destino' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Unidad (Vehículo)</label>
                                        <select value={formDest.data.vehiculo_id} onChange={(e) => formDest.setData('vehiculo_id', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm">
                                            <option value="">-- Seleccione --</option>
                                            {vehiculos.map((v) => <option key={v.id} value={v.id}>{labelVehiculo(v)}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Destino *</label>
                                        <input type="text" value={formDest.data.destino} onChange={(e) => formDest.setData('destino', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                        {formDest.errors.destino && <p className="text-red-500 text-xs mt-1">{formDest.errors.destino}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Ruta</label>
                                        <input type="text" value={formDest.data.ruta} onChange={(e) => formDest.setData('ruta', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Casetas</label>
                                        <input type="text" value={formDest.data.casetas} onChange={(e) => formDest.setData('casetas', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Costo ($)</label>
                                        <input type="number" step="0.01" min="0" value={formDest.data.costo} onChange={(e) => formDest.setData('costo', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Paradas</label>
                                        <input type="text" value={formDest.data.paradas} onChange={(e) => formDest.setData('paradas', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Kilometraje</label>
                                        <input type="text" value={formDest.data.kilometraje} onChange={(e) => formDest.setData('kilometraje', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">Tiempo Estimado de Viaje</label>
                                        <input type="text" value={formDest.data.tiempo_estimado} onChange={(e) => formDest.setData('tiempo_estimado', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-bold uppercase text-gray-700">Notas</label>
                                        <textarea rows="2" value={formDest.data.notas} onChange={(e) => formDest.setData('notas', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm" />
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-2 pt-3 border-t border-gray-100">
                                <button type="button" onClick={cerrarModal} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200">
                                    Cancelar
                                </button>
                                <button type="submit" className="flex-1 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b]">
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