import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import {
    Globe,
    Plus,
    Pencil,
    Trash2,
    X,
    FileText,
    Mail,
    Eye,
    PlusCircle,
    History,
    CheckCircle2,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const monedaUsd = (valor) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(valor || 0));

const INCOTERMS = [
    { code: 'EXW', label: 'EXW - Ex Works... named place' },
    { code: 'FCA', label: 'FCA - Free Carrier... named place' },
    { code: 'FAS', label: 'FAS - Free Alongside Ship... named port of shipment' },
    { code: 'FOB', label: 'FOB - Free On Board... named port of shipment' },
    { code: 'CFR', label: 'CFR - Cost and Freight... named port of destination' },
    { code: 'CPT', label: 'CPT - Carriage Paid To... named port of destination' },
    { code: 'CIF', label: 'CIF - Cost, Insurance, Freight... named port of destination' },
    { code: 'CIP', label: 'CIP - Carriage and Insurance Paid to... named place' },
    { code: 'DAT', label: 'DAT - Delivered At Terminal... named port' },
    { code: 'DAP', label: 'DAP - Delivered at Place... named port of destination' },
    { code: 'DDP', label: 'DDP - Delivered Duty Paid... named place of destination' },
];

const PAISES_INTERNACIONALES = [
    'China', 'Estados Unidos', 'Alemania', 'Japón', 'Corea del Sur', 'Taiwán',
    'Italia', 'España', 'Reino Unido', 'Francia', 'Canadá', 'Brasil', 'India',
];

export default function ComprasInternacionales({
    compras = [],
    empleados = [],
    proveedores = [],
    articulos = [],
    resumen = {},
}) {
    const { auth } = usePage().props;
    const sucursalActual = (auth.sucursales || []).find(
        (s) => Number(s.id) === Number(auth.sucursal_activa_id)
    );

    const [modalFormOpen, setModalFormOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [compraDetalle, setCompraDetalle] = useState(null);
    const [compraCorreo, setCompraCorreo] = useState(null);
    const [compraHistorial, setCompraHistorial] = useState(null);

    // Captura temporal de línea de equipo
    const [articuloSelId, setArticuloSelId] = useState('');
    const [descripcionManual, setDescripcionManual] = useState('');
    const [cantidadTemp, setCantidadTemp] = useState('1');
    const [precioTemp, setPrecioTemp] = useState('');
    const [descuentoProveedorActual, setDescuentoProveedorActual] = useState(0);

    const empleadosOrdenados = useMemo(
        () => [...empleados].sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es')),
        [empleados]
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
        compras,
        ['folio', 'fecha', 'equipo_principal', 'proveedor_nombre', 'origen', 'incoterm', 'estatus'],
        15
    );

    const formCompra = useForm({
        fecha: new Date().toISOString().slice(0, 10),
        comprador_id: '',
        comprador_telefono: '',
        proveedor_id: '',
        contacto_nombre: '',
        contacto_email: '',
        contacto_celular: '',
        origen: 'China',
        forma_pago: 'Wire Transfer (T/T)',
        tiempo_entrega_dias: '',
        incoterm: 'EXW',
        first_advance_pct: '100',
        second_advance_pct: '0',
        condiciones_pago: '',
        beneficiary: '',
        bank_name: '',
        account_no: '',
        swift_code: '',
        descuento_general: '0',
        air_freight: '0',
        notas: '',
        partidas: [],
    });

    const formCorreo = useForm({
        correo: '',
    });

    const contactosProveedor = useMemo(() => {
        const prov = proveedores.find((p) => Number(p.id) === Number(formCompra.data.proveedor_id));
        return prov?.contactos || [];
    }, [formCompra.data.proveedor_id, proveedores]);

    const totalesVivo = useMemo(() => {
        const sub1 = formCompra.data.partidas.reduce((acc, item) => {
            const cant = Number(item.cantidad || 0);
            const pu = Number(item.precio_unitario || 0);
            const desc = Number(item.descuento_porcentaje || 0);
            const linea = cant * (pu - (pu * desc) / 100);
            return acc + linea;
        }, 0);

        const descGen = Math.min(sub1, Math.max(0, Number(formCompra.data.descuento_general || 0)));
        const freight = Math.max(0, Number(formCompra.data.air_freight || 0));
        const importe = sub1 - descGen;
        const total = importe + freight;

        const pct1 = Math.max(0, Math.min(100, Number(formCompra.data.first_advance_pct || 0)));
        const pct2 = Math.max(0, Math.min(100, Number(formCompra.data.second_advance_pct || 0)));

        const firstAdvanceMonto = importe * (pct1 / 100);
        const secondAdvanceMonto = importe * (pct2 / 100);

        return {
            sub1,
            descGen,
            freight,
            importe,
            total,
            firstAdvanceMonto,
            secondAdvanceMonto,
        };
    }, [
        formCompra.data.partidas,
        formCompra.data.descuento_general,
        formCompra.data.air_freight,
        formCompra.data.first_advance_pct,
        formCompra.data.second_advance_pct,
    ]);

    const handleSeleccionarComprador = (empleadoId) => {
        const emp = empleadosOrdenados.find((e) => Number(e.id) === Number(empleadoId));
        formCompra.setData((prev) => ({
            ...prev,
            comprador_id: empleadoId,
            comprador_telefono: emp ? (emp.telefono || '') : '',
        }));
    };

    const handleSeleccionarProveedor = (id) => {
        const prov = proveedores.find((p) => Number(p.id) === Number(id));
        const primerContacto = prov?.contactos?.[0] || null;
        const descProv = Number(prov?.descuento || 0);

        setDescuentoProveedorActual(descProv);

        formCompra.setData((prev) => ({
            ...prev,
            proveedor_id: id,
            origen: prov?.origen || prev.origen,
            contacto_nombre: primerContacto ? primerContacto.nombre : '',
            contacto_email: primerContacto ? (primerContacto.email || '') : '',
            contacto_celular: primerContacto ? (primerContacto.celular || '') : '',
            beneficiary: prov?.beneficiary || '',
            bank_name: prov?.bank_name || '',
            account_no: prov?.account_no || '',
            swift_code: prov?.swift_code || '',
        }));
    };

    const handleSeleccionarContacto = (nombreContacto) => {
        const c = contactosProveedor.find((item) => item.nombre === nombreContacto);
        formCompra.setData((prev) => ({
            ...prev,
            contacto_nombre: nombreContacto,
            contacto_email: c?.email || '',
            contacto_celular: c?.celular || '',
        }));
    };

    const handleAdvanceChange = (campo, valorRaw) => {
        let num = Number(valorRaw);
        if (Number.isNaN(num) || num < 0) num = 0;
        if (num > 100) num = 100;

        const complemento = Math.round((100 - num) * 100) / 100;

        if (campo === 'first_advance_pct') {
            formCompra.setData((prev) => ({
                ...prev,
                first_advance_pct: String(num),
                second_advance_pct: String(complemento),
            }));
        } else {
            formCompra.setData((prev) => ({
                ...prev,
                second_advance_pct: String(num),
                first_advance_pct: String(complemento),
            }));
        }
    };

    const handleSeleccionarArticuloCatalogo = (id) => {
        setArticuloSelId(id);
        const art = articulos.find((a) => Number(a.id) === Number(id));
        if (art) {
            setDescripcionManual(art.nombre);
            setPrecioTemp(String(art.precio_compra || 0));
        }
    };

    const agregarPartida = () => {
        const descTexto = descripcionManual.trim();
        const cant = Number(cantidadTemp || 0);
        const pu = Number(precioTemp || 0);

        if (!descTexto || cant <= 0) return;

        const nuevaPartida = {
            articulo_id: articuloSelId ? Number(articuloSelId) : null,
            descripcion: descTexto,
            cantidad: cant,
            precio_unitario: pu,
            descuento_porcentaje: descuentoProveedorActual,
        };

        formCompra.setData('partidas', [...formCompra.data.partidas, nuevaPartida]);
        setArticuloSelId('');
        setDescripcionManual('');
        setCantidadTemp('1');
        setPrecioTemp('');
    };

    const actualizarPartida = (index, campo, valor) => {
        const copia = [...formCompra.data.partidas];
        copia[index] = { ...copia[index], [campo]: valor };
        formCompra.setData('partidas', copia);
    };

    const eliminarPartida = (index) => {
        formCompra.setData(
            'partidas',
            formCompra.data.partidas.filter((_, i) => i !== index)
        );
    };

    const abrirNuevaCompra = () => {
        setEditandoId(null);
        setDescuentoProveedorActual(0);
        formCompra.reset();
        formCompra.setData({
            fecha: new Date().toISOString().slice(0, 10),
            comprador_id: '',
            comprador_telefono: '',
            proveedor_id: '',
            contacto_nombre: '',
            contacto_email: '',
            contacto_celular: '',
            origen: 'China',
            forma_pago: 'Wire Transfer (T/T)',
            tiempo_entrega_dias: '',
            incoterm: 'EXW',
            first_advance_pct: '100',
            second_advance_pct: '0',
            condiciones_pago: '',
            beneficiary: '',
            bank_name: '',
            account_no: '',
            swift_code: '',
            descuento_general: '0',
            air_freight: '0',
            notas: '',
            partidas: [],
        });
        setModalFormOpen(true);
    };

    const abrirEditarCompra = (c) => {
        setEditandoId(c.id);
        formCompra.setData({
            fecha: c.fecha,
            comprador_id: c.comprador_id || '',
            comprador_telefono: c.comprador_telefono || '',
            proveedor_id: c.proveedor_id,
            contacto_nombre: c.contacto_nombre || '',
            contacto_email: c.contacto_email || '',
            contacto_celular: c.contacto_celular || '',
            origen: c.origen || '',
            forma_pago: c.forma_pago || '',
            tiempo_entrega_dias: c.tiempo_entrega_dias || '',
            incoterm: c.incoterm || 'EXW',
            first_advance_pct: String(c.first_advance_pct ?? 100),
            second_advance_pct: String(c.second_advance_pct ?? 0),
            condiciones_pago: c.condiciones_pago || '',
            beneficiary: c.beneficiary || '',
            bank_name: c.bank_name || '',
            account_no: c.account_no || '',
            swift_code: c.swift_code || '',
            descuento_general: String(c.descuento_general || 0),
            air_freight: String(c.air_freight || 0),
            notas: c.notas || '',
            partidas: c.detalles.map((d) => ({
                articulo_id: d.articulo_id,
                descripcion: d.descripcion,
                cantidad: d.cantidad,
                precio_unitario: d.precio_unitario,
                descuento_porcentaje: d.descuento_porcentaje,
            })),
        });
        setModalFormOpen(true);
    };

    const submitCompra = (e) => {
        e.preventDefault();
        if (editandoId) {
            formCompra.put(route('compras.internacionales.update', editandoId), {
                preserveScroll: true,
                onSuccess: () => setModalFormOpen(false),
            });
        } else {
            formCompra.post(route('compras.internacionales.store'), {
                preserveScroll: true,
                onSuccess: () => setModalFormOpen(false),
            });
        }
    };

    const cambiarEstatus = (compraId, estatus) => {
        router.patch(
            route('compras.internacionales.estatus', compraId),
            { estatus },
            { preserveScroll: true }
        );
    };

    const eliminarCompra = (c) => {
        if (confirm(`¿Eliminar la Orden de Compra Internacional "${c.folio}" por ${monedaUsd(c.total)} USD?`)) {
            router.delete(route('compras.internacionales.destroy', c.id), {
                preserveScroll: true,
            });
        }
    };

    const abrirModalCorreo = (c) => {
        setCompraCorreo(c);
        formCorreo.setData('correo', c.contacto_email || '');
    };

    const submitCorreo = (e) => {
        e.preventDefault();
        if (!compraCorreo) return;
        formCorreo.post(route('compras.internacionales.enviar-correo', compraCorreo.id), {
            preserveScroll: true,
            onSuccess: () => setCompraCorreo(null),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <Globe className="w-6 h-6 text-[#0277bd]" />
                            Compras Internacionales {sucursalActual ? `— ${sucursalActual.nombre}` : ''}
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Órdenes de compra internacionales en USD, Incoterms, anticipos, flete aéreo y transferencias SWIFT.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={abrirNuevaCompra}
                        className="inline-flex items-center gap-1.5 bg-[#0277bd] hover:bg-[#01579b] text-white px-4 py-2 rounded-lg text-xs font-bold shadow-xs transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Nueva Compra Internacional
                    </button>
                </div>
            }
        >
            <Head title="Compras Internacionales" />

            {/* TARJETAS KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-500 uppercase">Órdenes Internacionales</p>
                    <p className="text-xl font-extrabold text-gray-900 mt-1">{resumen.total_ordenes || 0}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-500 uppercase">En Tránsito / Pendientes</p>
                    <p className="text-xl font-extrabold text-amber-600 mt-1">{resumen.pendientes_count || 0}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-500 uppercase">Órdenes Recibidas</p>
                    <p className="text-xl font-extrabold text-emerald-600 mt-1">{resumen.recibidas_count || 0}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-500 uppercase">Total Comprado (USD)</p>
                    <p className="text-xl font-extrabold text-[#0277bd] mt-1">{monedaUsd(resumen.monto_total_usd)} USD</p>
                </div>
            </div>

            {/* TABLA DE COMPRAS INTERNACIONALES */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-xs">
                <TableToolbar
                    busqueda={busqueda}
                    setBusqueda={setBusqueda}
                    porPagina={porPagina}
                    setPorPagina={setPorPagina}
                    placeholder="Buscar orden, equipo, proveedor, país o Incoterm..."
                />

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-xs">
                        <thead className="bg-[#0277bd] text-white">
                            <tr>
                                <th className="px-3 py-3 text-left font-bold uppercase">Order</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Date</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Equipment</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Provider</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Country</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Qty</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Amount (USD)</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Total Price</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Status</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {paginados.length > 0 ? (
                                paginados.map((c) => (
                                    <tr key={c.id} className="hover:bg-sky-50/40 transition-colors">
                                        <td className="px-3 py-3 whitespace-nowrap font-bold text-[#0277bd]">
                                            {c.folio}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap font-mono text-gray-700">
                                            {c.fecha}
                                        </td>
                                        <td className="px-3 py-3 text-gray-800 max-w-xs truncate" title={c.equipo_principal}>
                                            {c.equipo_principal}
                                        </td>
                                        <td className="px-3 py-3 font-semibold text-gray-900">
                                            {c.proveedor_nombre}
                                        </td>
                                        <td className="px-3 py-3 text-gray-700 whitespace-nowrap">
                                            {c.origen || '-'} {c.incoterm ? `(${c.incoterm})` : ''}
                                        </td>
                                        <td className="px-3 py-3 text-center font-semibold">
                                            {c.cantidad_total}
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap text-gray-700">
                                            {monedaUsd(c.importe)}
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap font-extrabold text-gray-900">
                                            {monedaUsd(c.total)} USD
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                            <select
                                                value={c.estatus}
                                                onChange={(e) => cambiarEstatus(c.id, e.target.value)}
                                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase border-0 cursor-pointer ${
                                                    c.estatus === 'recibida'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : c.estatus === 'autorizada'
                                                        ? 'bg-sky-100 text-sky-800'
                                                        : c.estatus === 'cancelada'
                                                        ? 'bg-red-100 text-red-800'
                                                        : 'bg-amber-100 text-amber-800'
                                                }`}
                                            >
                                               {c.estatus_pago === 'pagada' ? (
                                                    <>
                                                        {c.estatus !== 'recibida' && (
                                                            <option value={c.estatus} disabled>
                                                                {c.estatus.toUpperCase()} (Pagada)
                                                            </option>
                                                        )}
                                                        <option value="recibida">RECIBIDA</option>
                                                    </>
                                                ) : (
                                                    <>
                                                        <option value="pendiente">PENDIENTE</option>
                                                        <option value="autorizada">AUTORIZADA</option>
                                                        <option value="cancelada">CANCELADA</option>
                                                    </>
                                                )}
                                            </select>
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                            <div className="inline-flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => setCompraDetalle(c)}
                                                    title="Ver detalle"
                                                    className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setCompraHistorial(c)}
                                                    title="Ver historial de movimientos e inventario"
                                                    className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg relative"
                                                >
                                                    <History className="w-3.5 h-3.5" />
                                                    {c.inventario_aplicado && (
                                                        <span
                                                            title="Inventario ingresado"
                                                            className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500"
                                                        />
                                                    )}
                                                </button>
                                                <a
                                                    href={route('compras.internacionales.pdf', c.id)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    title="Exportar PDF"
                                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                >
                                                    <FileText className="w-3.5 h-3.5" />
                                                </a>
                                                <button
                                                    type="button"
                                                    onClick={() => abrirModalCorreo(c)}
                                                    title="Enviar PDF por correo"
                                                    className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                                                >
                                                    <Mail className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => abrirEditarCompra(c)}
                                                    title="Editar compra"
                                                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => eliminarCompra(c)}
                                                    title="Eliminar compra"
                                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="10" className="px-4 py-8 text-center text-sm text-gray-400">
                                        No hay órdenes de compra internacionales registradas en esta sucursal.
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

            {/* MODAL 1: AGREGAR / EDITAR COMPRA INTERNACIONAL */}
            {modalFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full p-6 border border-gray-100 my-auto max-h-[94vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Globe className="w-5 h-5 text-[#0277bd]" />
                                {editandoId ? 'Editar Compra Internacional (USD)' : 'Registrar Compra Internacional (USD)'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalFormOpen(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={submitCompra} className="space-y-5">
                            {/* SECCIÓN 1: DATE, BUYER, PROVIDER, CONTACT, ORIGIN */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-sky-50/50 p-4 rounded-xl border border-sky-100">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Date *</label>
                                    <input
                                        type="date"
                                        value={formCompra.data.fecha}
                                        onChange={(e) => formCompra.setData('fecha', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                        required
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Buyer</label>
                                    <select
                                        value={formCompra.data.comprador_id}
                                        onChange={(e) => handleSeleccionarComprador(e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                    >
                                        <option value="">SELECT BUYER</option>
                                        {empleadosOrdenados.map((emp) => (
                                            <option key={emp.id} value={emp.id}>
                                                {emp.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Buyer Phone</label>
                                    <input
                                        type="text"
                                        value={formCompra.data.comprador_telefono}
                                        onChange={(e) => formCompra.setData('comprador_telefono', e.target.value)}
                                        placeholder="Phone"
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Provider *</label>
                                    <select
                                        value={formCompra.data.proveedor_id}
                                        onChange={(e) => handleSeleccionarProveedor(e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                        required
                                    >
                                        <option value="">SELECT PROVIDER</option>
                                        {proveedores.map((prov) => (
                                            <option key={prov.id} value={prov.id}>
                                                {prov.nombre} {prov.origen ? `(${prov.origen})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Origin Country</label>
                                    <input
                                        list="lista-paises-intl"
                                        value={formCompra.data.origen}
                                        onChange={(e) => formCompra.setData('origen', e.target.value)}
                                        placeholder="Country"
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                    />
                                    <datalist id="lista-paises-intl">
                                        {PAISES_INTERNACIONALES.map((pais) => (
                                            <option key={pais} value={pais} />
                                        ))}
                                    </datalist>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Contact</label>
                                    <select
                                        value={formCompra.data.contacto_nombre}
                                        onChange={(e) => handleSeleccionarContacto(e.target.value)}
                                        disabled={!formCompra.data.proveedor_id}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-xs disabled:bg-gray-100"
                                    >
                                        <option value="">
                                            {!formCompra.data.proveedor_id
                                                ? '-- SELECT PROVIDER --'
                                                : contactosProveedor.length > 0
                                                ? '-- SELECT CONTACT --'
                                                : 'No contacts'}
                                        </option>
                                        {contactosProveedor.map((c, idx) => (
                                            <option key={idx} value={c.nombre}>
                                                {c.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 uppercase">E-mail</label>
                                    <input
                                        type="email"
                                        value={formCompra.data.contacto_email}
                                        onChange={(e) => formCompra.setData('contacto_email', e.target.value)}
                                        placeholder="contact@provider.com"
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Mobile Phone</label>
                                    <input
                                        type="text"
                                        value={formCompra.data.contacto_celular}
                                        onChange={(e) => formCompra.setData('contacto_celular', e.target.value)}
                                        placeholder="+86 ..."
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                    />
                                </div>
                            </div>

                            {/* SECCIÓN 2: AGREGAR EQUIPO (USD) */}
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                <p className="text-xs font-bold text-gray-700 uppercase mb-2">
                                    Add Equipment (USD)
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end">
                                    {articulos.length > 0 && (
                                        <div className="md:col-span-4">
                                            <label className="block text-[11px] font-semibold text-gray-600">
                                                Catalog
                                            </label>
                                            <select
                                                value={articuloSelId}
                                                onChange={(e) => handleSeleccionarArticuloCatalogo(e.target.value)}
                                                className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                            >
                                                <option value="">-- SELECT EQUIPMENT --</option>
                                                {articulos.map((art) => (
                                                    <option key={art.id} value={art.id}>
                                                        {art.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    <div className={articulos.length > 0 ? 'md:col-span-4' : 'md:col-span-7'}>
                                        <label className="block text-[11px] font-semibold text-gray-600">
                                            Equipment Description *
                                        </label>
                                        <input
                                            type="text"
                                            value={descripcionManual}
                                            onChange={(e) => setDescripcionManual(e.target.value)}
                                            placeholder="Equipment name / model"
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                        />
                                    </div>

                                    <div className="md:col-span-1">
                                        <label className="block text-[11px] font-semibold text-gray-600">Quantity</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            value={cantidadTemp}
                                            onChange={(e) => setCantidadTemp(e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-xs text-center"
                                        />
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-[11px] font-semibold text-gray-600">Unit Price (USD)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={precioTemp}
                                            onChange={(e) => setPrecioTemp(e.target.value)}
                                            placeholder="0.00"
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-xs text-right"
                                        />
                                    </div>

                                    <div className="md:col-span-1">
                                        <button
                                            type="button"
                                            onClick={agregarPartida}
                                            className="w-full inline-flex items-center justify-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-2 rounded-lg text-xs font-bold"
                                        >
                                            <PlusCircle className="w-4 h-4" />
                                            ADD
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* SECCIÓN 3: TABLA DE PARTIDAS */}
                            <div className="overflow-x-auto border border-gray-200 rounded-xl">
                                <table className="min-w-full divide-y divide-gray-200 text-xs">
                                    <thead className="bg-[#0277bd] text-white">
                                        <tr>
                                            <th className="px-3 py-2 text-center font-bold uppercase w-20">Quantity</th>
                                            <th className="px-3 py-2 text-left font-bold uppercase">Equipment</th>
                                            <th className="px-3 py-2 text-right font-bold uppercase w-28">Unit Price</th>
                                            <th className="px-3 py-2 text-right font-bold uppercase w-24">Discount %</th>
                                            <th className="px-3 py-2 text-right font-bold uppercase w-32">Total Price</th>
                                            <th className="px-3 py-2 text-center font-bold uppercase w-14"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 bg-white">
                                        {formCompra.data.partidas.length > 0 ? (
                                            formCompra.data.partidas.map((item, idx) => {
                                                const totalLinea =
                                                    Number(item.cantidad || 0) *
                                                    (Number(item.precio_unitario || 0) -
                                                        (Number(item.precio_unitario || 0) *
                                                            Number(item.descuento_porcentaje || 0)) /
                                                            100);
                                                return (
                                                    <tr key={idx}>
                                                        <td className="px-2 py-2">
                                                            <input
                                                                type="number"
                                                                step="0.01"
                                                                min="0.01"
                                                                value={item.cantidad}
                                                                onChange={(e) =>
                                                                    actualizarPartida(idx, 'cantidad', e.target.value)
                                                                }
                                                                className="w-full rounded border-gray-300 text-xs text-center"
                                                            />
                                                        </td>
                                                        <td className="px-2 py-2 text-gray-800 font-medium">
                                                            {item.descripcion}
                                                        </td>
                                                        <td className="px-2 py-2">
                                                            <input
                                                                type="number"
                                                                step="0.01"
                                                                min="0"
                                                                value={item.precio_unitario}
                                                                onChange={(e) =>
                                                                    actualizarPartida(idx, 'precio_unitario', e.target.value)
                                                                }
                                                                className="w-full rounded border-gray-300 text-xs text-right"
                                                            />
                                                        </td>
                                                        <td className="px-2 py-2">
                                                            <input
                                                                type="number"
                                                                step="0.01"
                                                                min="0"
                                                                max="100"
                                                                value={item.descuento_porcentaje}
                                                                onChange={(e) =>
                                                                    actualizarPartida(
                                                                        idx,
                                                                        'descuento_porcentaje',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                className="w-full rounded border-gray-300 text-xs text-right"
                                                            />
                                                        </td>
                                                        <td className="px-3 py-2 text-right font-bold text-gray-900">
                                                            {monedaUsd(totalLinea)}
                                                        </td>
                                                        <td className="px-2 py-2 text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => eliminarPartida(idx)}
                                                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="px-4 py-6 text-center text-gray-400">
                                                    Agrega uno o más equipos a la orden internacional.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            {formCompra.errors.partidas && (
                                <p className="text-red-500 text-xs">{formCompra.errors.partidas}</p>
                            )}

                            {/* SECCIÓN 4: CONDICIONES COMERCIALES, DATOS BANCARIOS Y TOTALES USD */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                                {/* Columna 1: Commercial Terms */}
                                <div className="lg:col-span-4 bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2.5 text-xs">
                                    <p className="font-bold text-[#0277bd] uppercase border-b border-gray-200 pb-1">
                                        Commercial Terms
                                    </p>

                                    <div>
                                        <label className="block font-bold text-gray-700 uppercase">Way to Pay</label>
                                        <input
                                            type="text"
                                            maxLength={60}
                                            value={formCompra.data.forma_pago}
                                            onChange={(e) => formCompra.setData('forma_pago', e.target.value)}
                                            className="mt-1 block w-full rounded border-gray-300 text-xs"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block font-bold text-gray-700 uppercase">Delivery (Days)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={formCompra.data.tiempo_entrega_dias}
                                                onChange={(e) => formCompra.setData('tiempo_entrega_dias', e.target.value)}
                                                placeholder="30"
                                                className="mt-1 block w-full rounded border-gray-300 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-bold text-gray-700 uppercase">Incoterm</label>
                                            <select
                                                value={formCompra.data.incoterm}
                                                onChange={(e) => formCompra.setData('incoterm', e.target.value)}
                                                className="mt-1 block w-full rounded border-gray-300 text-xs"
                                            >
                                                {INCOTERMS.map((inc) => (
                                                    <option key={inc.code} value={inc.code}>
                                                        {inc.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block font-bold text-gray-700 uppercase">First Advance %</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={formCompra.data.first_advance_pct}
                                                onChange={(e) => handleAdvanceChange('first_advance_pct', e.target.value)}
                                                className="mt-1 block w-full rounded border-gray-300 text-xs text-right"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-bold text-gray-700 uppercase">Balance %</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={formCompra.data.second_advance_pct}
                                                onChange={(e) => handleAdvanceChange('second_advance_pct', e.target.value)}
                                                className="mt-1 block w-full rounded border-gray-300 text-xs text-right"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block font-bold text-gray-700 uppercase">Payment Terms</label>
                                        <input
                                            type="text"
                                            maxLength={200}
                                            value={formCompra.data.condiciones_pago}
                                            onChange={(e) => formCompra.setData('condiciones_pago', e.target.value)}
                                            placeholder="e.g. 30% deposit, 70% before shipment"
                                            className="mt-1 block w-full rounded border-gray-300 text-xs"
                                        />
                                    </div>
                                </div>

                                {/* Columna 2: Bank Details & Notes */}
                                <div className="lg:col-span-4 bg-amber-50/40 p-4 rounded-xl border border-amber-200/70 space-y-2.5 text-xs">
                                    <p className="font-bold text-amber-800 uppercase border-b border-amber-200/70 pb-1">
                                        Beneficiary Bank Details
                                    </p>

                                    <div>
                                        <label className="block font-bold text-gray-700 uppercase">Beneficiary</label>
                                        <input
                                            type="text"
                                            value={formCompra.data.beneficiary}
                                            onChange={(e) => formCompra.setData('beneficiary', e.target.value)}
                                            className="mt-1 block w-full rounded border-gray-300 text-xs"
                                        />
                                    </div>

                                    <div>
                                        <label className="block font-bold text-gray-700 uppercase">Bank Name</label>
                                        <input
                                            type="text"
                                            value={formCompra.data.bank_name}
                                            onChange={(e) => formCompra.setData('bank_name', e.target.value)}
                                            className="mt-1 block w-full rounded border-gray-300 text-xs"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block font-bold text-gray-700 uppercase">Account No.</label>
                                            <input
                                                type="text"
                                                value={formCompra.data.account_no}
                                                onChange={(e) => formCompra.setData('account_no', e.target.value)}
                                                className="mt-1 block w-full rounded border-gray-300 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-bold text-gray-700 uppercase">SWIFT Code</label>
                                            <input
                                                type="text"
                                                value={formCompra.data.swift_code}
                                                onChange={(e) => formCompra.setData('swift_code', e.target.value)}
                                                className="mt-1 block w-full rounded border-gray-300 text-xs"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block font-bold text-gray-700 uppercase">Notes</label>
                                        <textarea
                                            rows="2"
                                            value={formCompra.data.notas}
                                            onChange={(e) => formCompra.setData('notas', e.target.value)}
                                            placeholder="Shipping instructions, packing notes..."
                                            className="mt-1 block w-full rounded border-gray-300 text-xs"
                                        />
                                    </div>
                                </div>

                                {/* Columna 3: Totales USD */}
                                <div className="lg:col-span-4 bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2 text-xs">
                                    <p className="font-bold text-[#0277bd] uppercase border-b border-gray-200 pb-1">
                                        Summary (USD)
                                    </p>

                                    <div className="flex justify-between">
                                        <span className="font-bold text-gray-600">IMPORTE =</span>
                                        <span className="font-bold text-gray-900">{monedaUsd(totalesVivo.sub1)}</span>
                                    </div>

                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-bold text-gray-600">DESCUENTO =</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={formCompra.data.descuento_general}
                                            onChange={(e) => formCompra.setData('descuento_general', e.target.value)}
                                            className="w-28 rounded border-gray-300 text-xs text-right py-1"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-bold text-gray-600">AIR FREIGHT =</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={formCompra.data.air_freight}
                                            onChange={(e) => formCompra.setData('air_freight', e.target.value)}
                                            className="w-28 rounded border-gray-300 text-xs text-right py-1"
                                        />
                                    </div>

                                    <div className="flex justify-between text-gray-700">
                                        <span className="font-bold">FIRST ADVANCE ({formCompra.data.first_advance_pct}%) =</span>
                                        <span className="font-semibold">{monedaUsd(totalesVivo.firstAdvanceMonto)}</span>
                                    </div>

                                    <div className="flex justify-between text-gray-700">
                                        <span className="font-bold">BALANCE ({formCompra.data.second_advance_pct}%) =</span>
                                        <span className="font-semibold">{monedaUsd(totalesVivo.secondAdvanceMonto)}</span>
                                    </div>

                                    <div className="flex justify-between pt-2 border-t border-gray-300 text-sm">
                                        <span className="font-extrabold text-[#0277bd]">TOTAL (USD) =</span>
                                        <span className="font-extrabold text-[#0277bd]">{monedaUsd(totalesVivo.total)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setModalFormOpen(false)}
                                    className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={formCompra.processing}
                                    className="px-5 py-2 text-sm font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50"
                                >
                                    {editandoId ? 'Actualizar Compra' : 'Guardar Compra Internacional'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: VER DETALLE DE ORDEN */}
            {compraDetalle && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Purchase Order {compraDetalle.folio}
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Provider: <strong>{compraDetalle.proveedor_nombre}</strong> ({compraDetalle.origen}) •
                                    Incoterm: <strong>{compraDetalle.incoterm}</strong>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCompraDetalle(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="overflow-x-auto max-h-80">
                            <table className="min-w-full divide-y divide-gray-200 text-xs">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-3 py-2 text-center font-bold text-gray-600">Qty</th>
                                        <th className="px-3 py-2 text-left font-bold text-gray-600">Equipment</th>
                                        <th className="px-3 py-2 text-right font-bold text-gray-600">Unit Price</th>
                                        <th className="px-3 py-2 text-right font-bold text-gray-600">Disc.</th>
                                        <th className="px-3 py-2 text-right font-bold text-gray-600">Total (USD)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {compraDetalle.detalles.map((d) => (
                                        <tr key={d.id}>
                                            <td className="px-3 py-2 text-center">{d.cantidad}</td>
                                            <td className="px-3 py-2">{d.descripcion}</td>
                                            <td className="px-3 py-2 text-right">{monedaUsd(d.precio_unitario)}</td>
                                            <td className="px-3 py-2 text-right">{d.descuento_porcentaje}%</td>
                                            <td className="px-3 py-2 text-right font-bold">{monedaUsd(d.total_linea)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex justify-between items-center pt-4 mt-3 border-t border-gray-100">
                            <a
                                href={route('compras.internacionales.pdf', compraDetalle.id)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700"
                            >
                                <FileText className="w-4 h-4" />
                                Abrir PDF (USD)
                            </a>
                            <button
                                type="button"
                                onClick={() => setCompraDetalle(null)}
                                className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 3: ENVIAR POR CORREO */}
            {compraCorreo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900">
                                Send Purchase Order {compraCorreo.folio}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setCompraCorreo(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={submitCorreo} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Recipient E-mail *
                                </label>
                                <input
                                    type="email"
                                    value={formCorreo.data.correo}
                                    onChange={(e) => formCorreo.setData('correo', e.target.value)}
                                    placeholder="provider@company.com"
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    required
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setCompraCorreo(null)}
                                    className="px-4 py-2 text-xs bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={formCorreo.processing}
                                    className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
                                >
                                    Send PDF
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 4: HISTORIAL DE COMPRAS E INVENTARIO */}
            {compraHistorial && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                    <History className="w-5 h-5 text-amber-600" />
                                    Historial — {compraHistorial.folio}
                                </h3>
                                <p className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                                    <span>Provider: <strong>{compraHistorial.proveedor_nombre}</strong></span>
                                    {compraHistorial.inventario_aplicado && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                                            <CheckCircle2 className="w-3 h-3" />
                                            Inventario Aplicado
                                        </span>
                                    )}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCompraHistorial(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
                            {compraHistorial.historiales && compraHistorial.historiales.length > 0 ? (
                                compraHistorial.historiales.map((h) => (
                                    <div
                                        key={h.id}
                                        className="p-3 rounded-xl border border-gray-100 bg-gray-50/70 flex flex-col gap-1 text-xs"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-gray-800 uppercase">
                                                {h.accion.replace('_', ' ')}
                                            </span>
                                            <span className="font-mono text-[11px] text-gray-500">
                                                {h.fecha} • {h.usuario}
                                            </span>
                                        </div>
                                        <p className="text-gray-700">{h.detalle}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-sm text-gray-400 py-6">
                                    Aún no hay movimientos registrados en el historial de esta orden.
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end pt-4 mt-3 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={() => setCompraHistorial(null)}
                                className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}