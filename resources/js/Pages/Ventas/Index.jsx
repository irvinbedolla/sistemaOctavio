import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import {
    BadgeDollarSign,
    Plus,
    Search,
    FileText,
    CheckCircle2,
    Copy,
    Trash2,
    Pencil,
    AlertTriangle,
    Info,
    PackageCheck,
    X,
    Layers,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const formatDinero = (valor, moneda = 'MXN') =>
    new Intl.NumberFormat(moneda === 'USD' ? 'en-US' : 'es-MX', {
        style: 'currency',
        currency: moneda === 'USD' ? 'USD' : 'MXN',
    }).format(Number(valor || 0));

const hoyIso = () => new Date().toISOString().slice(0, 10);

const INITIAL_FORM = {
    fecha: hoyIso(),
    cliente_id: '',
    rfc: '',
    direccion: '',
    contacto_nombre: '',
    contacto_email: '',
    contacto_celular: '',
    vendedor_id: '',
    vendedor_email: '',
    vendedor_celular: '',
    moneda: 'MXN',
    vigencia: '',
    forma_pago: '',
    tiempo_entrega: '',
    tiempo_garantia: '',
    fob: '',
    notas: '',
    descuento: 0,
};

export default function VentasIndex({
    ventas = [],
    clientes = [],
    empleados = [],
    articulos = [],
}) {
    const { flash, errors: serverErrors } = usePage().props;

    // 'consultar' | 'formulario'
    const [modo, setModo] = useState('consultar');
    const [editandoVenta, setEditandoVenta] = useState(null);

    const [form, setForm] = useState(INITIAL_FORM);
    const [contactosDisponibles, setContactosDisponibles] = useState([]);

    // Selector rápido de artículo
    const [articuloSelId, setArticuloSelId] = useState('');
    const [cantidadSel, setCantidadSel] = useState(1);

    // Partidas agregadas
    const [detalles, setDetalles] = useState([]);

    // Modal insertar equipo por Área
    const [modalInsertarArea, setModalInsertarArea] = useState(null);
    const [modalArticuloId, setModalArticuloId] = useState('');
    const [modalCantidad, setModalCantidad] = useState(1);

    // Modal de Alerta / Confirmación informativa
    const [confirmacion, setConfirmacion] = useState(null);
    const [procesando, setProcesando] = useState(false);

    const ventasEnriquecidas = useMemo(
        () =>
            ventas.map((v) => ({
                ...v,
                equipoResumen:
                    v.detalles && v.detalles.length > 0
                        ? v.detalles.length === 1
                            ? v.detalles[0].descripcion
                            : `${v.detalles[0].descripcion} (+${v.detalles.length - 1} más)`
                        : '-',
            })),
        [ventas]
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
        ventasEnriquecidas,
        ['folio', 'contrato_folio', 'cliente_nombre', 'vendedor_nombre', 'equipoResumen', 'estatus'],
        15
    );

    const handleClienteChange = (clienteId) => {
        const cli = clientes.find((c) => String(c.id) === String(clienteId));
        if (!cli) {
            setContactosDisponibles([]);
            setForm((prev) => ({
                ...prev,
                cliente_id: '',
                rfc: '',
                direccion: '',
                contacto_nombre: '',
                contacto_email: '',
                contacto_celular: '',
            }));
            return;
        }

        const listaContactos = cli.contactos || [];
        const primero = listaContactos[0] || null;

        setContactosDisponibles(listaContactos);
        setForm((prev) => ({
            ...prev,
            cliente_id: cli.id,
            rfc: cli.rfc || '',
            direccion: cli.direccion || '',
            contacto_nombre: primero ? primero.nombre : '',
            contacto_email: primero ? primero.email : '',
            contacto_celular: primero ? primero.celular : '',
        }));
    };

    const handleContactoChange = (nombreContacto) => {
        const cont = contactosDisponibles.find((c) => c.nombre === nombreContacto);
        setForm((prev) => ({
            ...prev,
            contacto_nombre: nombreContacto,
            contacto_email: cont ? cont.email : '',
            contacto_celular: cont ? cont.celular : '',
        }));
    };

    const handleVendedorChange = (vendedorId) => {
        const vend = empleados.find((e) => String(e.id) === String(vendedorId));
        setForm((prev) => ({
            ...prev,
            vendedor_id: vendedorId,
            vendedor_email: vend ? vend.email : '',
            vendedor_celular: vend ? vend.celular : '',
        }));
    };

    const agregarPartida = (artId, cant) => {
        const art = articulos.find((a) => String(a.id) === String(artId));
        if (!art) {
            alert('Por favor selecciona un artículo.');
            return false;
        }

        const c = Number(cant);
        if (c <= 0 || isNaN(c)) {
            alert('Ingresa una cantidad válida mayor a 0.');
            return false;
        }

        if (c > Number(art.stock || 0)) {
            alert(
                `Aviso de existencia: "${art.nombre}" tiene ${art.stock} unidades en inventario y estás cotizando ${c}. Puedes guardarlo como cotización, pero necesitarás existencia suficiente para confirmar la venta.`
            );
        }

        setDetalles((prev) => [
            ...prev,
            {
                uid: Date.now() + Math.random(),
                articulo_id: art.id,
                area_id: art.area_id,
                area_nombre: art.area_nombre || 'GENERAL',
                descripcion: art.nombre,
                cantidad: c,
                precio_unitario: Number(art.precio || 0),
            },
        ]);

        return true;
    };

    const handleAgregarPrincipal = () => {
        if (agregarPartida(articuloSelId, cantidadSel)) {
            setArticuloSelId('');
            setCantidadSel(1);
        }
    };

    const handleInsertarEnArea = () => {
        if (agregarPartida(modalArticuloId, modalCantidad)) {
            setModalInsertarArea(null);
            setModalArticuloId('');
            setModalCantidad(1);
        }
    };

    const actualizarFila = (uid, campo, valor) => {
        setDetalles((prev) =>
            prev.map((item) => (item.uid === uid ? { ...item, [campo]: valor } : item))
        );
    };

    const eliminarFila = (uid) => {
        setDetalles((prev) => prev.filter((item) => item.uid !== uid));
    };

    const detallesPorArea = useMemo(() => {
        const mapa = new Map();
        detalles.forEach((d) => {
            const key = d.area_nombre || 'GENERAL';
            if (!mapa.has(key)) {
                mapa.set(key, {
                    area_id: d.area_id,
                    area_nombre: key,
                    items: [],
                });
            }
            mapa.get(key).items.push(d);
        });
        return Array.from(mapa.values());
    }, [detalles]);

    const totales = useMemo(() => {
        const subtotal = detalles.reduce(
            (acc, d) => acc + Number(d.cantidad || 0) * Number(d.precio_unitario || 0),
            0
        );
        const desc = Math.min(subtotal, Math.max(0, Number(form.descuento || 0)));
        const importe = subtotal - desc;
        const iva = importe * 0.16;
        const total = importe + iva;
        return { subtotal, descuento: desc, importe, iva, total };
    }, [detalles, form.descuento]);

    const abrirNuevaCotizacion = () => {
        setEditandoVenta(null);
        setForm({ ...INITIAL_FORM, fecha: hoyIso() });
        setContactosDisponibles([]);
        setDetalles([]);
        setModo('formulario');
    };

    const abrirEditarCotizacion = (v) => {
        const cli = clientes.find((c) => String(c.id) === String(v.cliente_id));
        setContactosDisponibles(cli?.contactos || []);
        setEditandoVenta(v);
        setForm({
            fecha: v.fecha || hoyIso(),
            cliente_id: v.cliente_id || '',
            rfc: v.cliente_rfc || '',
            direccion: v.cliente_direccion || '',
            contacto_nombre: v.contacto_nombre || '',
            contacto_email: v.contacto_email || '',
            contacto_celular: v.contacto_celular || '',
            vendedor_id: v.vendedor_id || '',
            vendedor_email: v.vendedor_email || '',
            vendedor_celular: v.vendedor_celular || '',
            moneda: v.moneda || 'MXN',
            vigencia: v.vigencia || '',
            forma_pago: v.forma_pago || '',
            tiempo_entrega: v.tiempo_entrega || '',
            tiempo_garantia: v.tiempo_garantia || '',
            fob: v.fob || '',
            notas: v.notas || '',
            descuento: Number(v.descuento || 0),
        });
        setDetalles(
            (v.detalles || []).map((d) => ({
                uid: d.id || Date.now() + Math.random(),
                articulo_id: d.articulo_id,
                area_id: d.area_id,
                area_nombre: d.area_nombre || 'GENERAL',
                descripcion: d.descripcion,
                cantidad: Number(d.cantidad),
                precio_unitario: Number(d.precio_unitario),
            }))
        );
        setModo('formulario');
    };

    const solicitarGuardarCotizacion = (e) => {
        e.preventDefault();
        if (!form.cliente_id) {
            alert('Por favor selecciona un Cliente.');
            return;
        }
        if (detalles.length === 0) {
            alert('Agrega al menos un artículo a la venta.');
            return;
        }

        setConfirmacion({
            titulo: editandoVenta
                ? `Actualizar Cotización de Venta ${editandoVenta.folio}`
                : 'Guardar Nueva Cotización de Venta',
            tipo: 'info',
            mensaje: 'Revisa lo que sucederá al guardar este documento:',
            puntos: [
                `Se guardará con estatus COTIZACIÓN por un total de ${formatDinero(
                    totales.total,
                    form.moneda
                )}.`,
                'El inventario NO se descontará todavía hasta que presiones "Generar Contrato / Confirmar Venta".',
            ],
            botonTexto: editandoVenta ? 'Sí, Actualizar Cotización' : 'Sí, Guardar Cotización',
            onConfirm: () => {
                setProcesando(true);
                const payload = {
                    ...form,
                    detalles: detalles.map((d) => ({
                        articulo_id: d.articulo_id,
                        area_id: d.area_id,
                        area_nombre: d.area_nombre,
                        descripcion: d.descripcion,
                        cantidad: d.cantidad,
                        precio_unitario: d.precio_unitario,
                    })),
                };

                if (editandoVenta) {
                    router.put(route('ventas.update', editandoVenta.id), payload, {
                        onSuccess: () => {
                            setConfirmacion(null);
                            setModo('consultar');
                        },
                        onFinish: () => setProcesando(false),
                    });
                } else {
                    router.post(route('ventas.store'), payload, {
                        onSuccess: () => {
                            setConfirmacion(null);
                            setModo('consultar');
                        },
                        onFinish: () => setProcesando(false),
                    });
                }
            },
        });
    };

    const solicitarGenerarContrato = (venta) => {
        setConfirmacion({
            titulo: `Confirmar Venta / Generar Contrato (${venta.folio})`,
            tipo: 'warning',
            mensaje: `Estás a punto de confirmar la venta ${venta.folio} para "${venta.cliente_nombre}". Al confirmar ocurrirá lo siguiente:`,
            puntos: [
                `Se DESCONTARÁN definitivamente del inventario físico las cantidades de los ${venta.detalles.length} renglones vendidos.`,
                'El estatus cambiará a VENDIDA / CONTRATO y se generará su folio oficial de venta.',
                'Se habilitará el PDF del contrato/nota de venta y ya no podrá editarse.',
            ],
            botonTexto: 'Confirmar Venta y Descontar Stock',
            onConfirm: () => {
                setProcesando(true);
                router.post(
                    route('ventas.generar-contrato', venta.id),
                    {},
                    {
                        preserveScroll: true,
                        onSuccess: () => setConfirmacion(null),
                        onFinish: () => setProcesando(false),
                    }
                );
            },
        });
    };

    const solicitarCopiarCotizacion = (venta) => {
        setConfirmacion({
            titulo: `Copiar Cotización ${venta.folio}`,
            tipo: 'info',
            mensaje: 'Se creará un duplicado independiente de esta cotización de venta:',
            puntos: [
                'Se copiarán el cliente, vendedor, condiciones comerciales y todos los artículos.',
                'La copia nacerá con un nuevo folio y estatus COTIZACIÓN (sin descontar inventario).',
            ],
            botonTexto: 'Sí, Duplicar Cotización',
            onConfirm: () => {
                setProcesando(true);
                router.post(
                    route('ventas.copiar', venta.id),
                    {},
                    {
                        preserveScroll: true,
                        onSuccess: () => setConfirmacion(null),
                        onFinish: () => setProcesando(false),
                    }
                );
            },
        });
    };

    const solicitarEliminar = (venta) => {
        setConfirmacion({
            titulo: `Eliminar ${venta.contrato_folio || venta.folio}`,
            tipo: 'danger',
            mensaje: `¿Estás seguro de eliminar este registro de "${venta.cliente_nombre}"?`,
            puntos: [
                venta.inventario_descontado
                    ? 'Como esta venta ya había descontado inventario, se REINTEGRARÁN las unidades al almacén automáticamente.'
                    : 'Se eliminará permanentemente esta cotización del sistema.',
            ],
            botonTexto: 'Sí, Eliminar Registro',
            onConfirm: () => {
                setProcesando(true);
                router.delete(route('ventas.destroy', venta.id), {
                    preserveScroll: true,
                    onSuccess: () => setConfirmacion(null),
                    onFinish: () => setProcesando(false),
                });
            },
        });
    };

    const artSeleccionadoObj = articulos.find((a) => String(a.id) === String(articuloSelId));

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <BadgeDollarSign className="w-6 h-6 text-[#0277bd]" />
                            Módulo de Ventas
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Cotizaciones de Venta, Contratos y Salida de Inventario
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setModo('consultar')}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold uppercase transition-colors ${
                                modo === 'consultar'
                                    ? 'bg-[#f59e0b] text-white shadow-xs'
                                    : 'bg-[#0277bd] text-white hover:bg-[#01579b]'
                            }`}
                        >
                            <Search className="w-4 h-4" />
                            Consultar ({ventas.length})
                        </button>
                        <button
                            type="button"
                            onClick={abrirNuevaCotizacion}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold uppercase transition-colors ${
                                modo === 'formulario' && !editandoVenta
                                    ? 'bg-[#f59e0b] text-white shadow-xs'
                                    : 'bg-[#0277bd] text-white hover:bg-[#01579b]'
                            }`}
                        >
                            <Plus className="w-4 h-4" />
                            Nueva Cotización
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Ventas" />

            {/* BANNER DE ALERTAS DEL SERVIDOR */}
            {flash?.success && (
                <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>{flash.success}</div>
                </div>
            )}

            {serverErrors?.contrato && (
                <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm whitespace-pre-line flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                        <p className="font-bold">No se pudo confirmar la venta:</p>
                        <p className="mt-1">{serverErrors.contrato}</p>
                    </div>
                </div>
            )}

            {modo === 'consultar' ? (
                /* ================= VISTA CONSULTAR VENTAS ================= */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Cotizaciones y Contratos de Venta ({filtrados.length})
                        </h3>

                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar folio, contrato, cliente, equipo..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-xs">
                            <thead className="bg-[#0277bd] text-white">
                                <tr>
                                    <th className="px-3 py-3 text-center font-bold uppercase">Cotización</th>
                                    <th className="px-3 py-3 text-center font-bold uppercase">
                                        Contrato / Inventario
                                    </th>
                                    <th className="px-3 py-3 text-left font-bold uppercase">Equipo</th>
                                    <th className="px-3 py-3 text-left font-bold uppercase">Cliente</th>
                                    <th className="px-3 py-3 text-right font-bold uppercase">Precio Total</th>
                                    <th className="px-3 py-3 text-center font-bold uppercase">Estatus</th>
                                    <th className="px-3 py-3 text-right font-bold uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginados.length > 0 ? (
                                    paginados.map((v) => (
                                        <tr key={v.id} className="hover:bg-sky-50/50">
                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        v.estatus === 'cotizacion'
                                                            ? abrirEditarCotizacion(v)
                                                            : window.open(route('ventas.pdf', v.id), '_blank')
                                                    }
                                                    className="font-bold text-[#0277bd] hover:underline"
                                                >
                                                    {v.folio}
                                                </button>
                                                <div className="text-[11px] text-gray-400">{v.fecha}</div>
                                            </td>

                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                                {v.estatus === 'cotizacion' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => solicitarGenerarContrato(v)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#f59e0b] text-white font-bold hover:bg-[#d97706] shadow-2xs"
                                                    >
                                                        <PackageCheck className="w-3.5 h-3.5" />
                                                        Generar Contrato
                                                    </button>
                                                ) : (
                                                    <div className="flex items-center justify-center gap-2">
                                                        <span className="font-bold text-gray-800">
                                                            {v.contrato_folio}
                                                        </span>
                                                        <a
                                                            href={route('ventas.pdf', v.id)}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center gap-1 text-[#0277bd] font-bold hover:underline"
                                                        >
                                                            <FileText className="w-3.5 h-3.5 text-red-500" />
                                                            PDF
                                                        </a>
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-3 py-3 text-gray-700 font-medium">
                                                {v.equipoResumen}
                                            </td>

                                            <td className="px-3 py-3">
                                                <div className="font-bold text-gray-900">{v.cliente_nombre}</div>
                                                <div className="text-[11px] text-gray-500">
                                                    Vendedor: {v.vendedor_nombre}
                                                </div>
                                            </td>

                                            <td className="px-3 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                                                {formatDinero(v.total, v.moneda)}
                                                <div className="text-[10px] text-gray-400">{v.moneda}</div>
                                            </td>

                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                                {v.estatus === 'cotizacion' ? (
                                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 uppercase">
                                                        Cotización
                                                    </span>
                                                ) : (
                                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 uppercase">
                                                        Vendida / Contrato
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-3 py-3 text-right whitespace-nowrap space-x-1">
                                                <a
                                                    href={route('ventas.pdf', v.id)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                    title="Ver PDF"
                                                >
                                                    <FileText className="w-4 h-4" />
                                                </a>
                                                {v.estatus === 'cotizacion' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => abrirEditarCotizacion(v)}
                                                        className="p-1.5 text-[#0277bd] hover:bg-sky-50 rounded-lg"
                                                        title="Editar Cotización"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => solicitarCopiarCotizacion(v)}
                                                    className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg"
                                                    title="Copiar Cotización"
                                                >
                                                    <Copy className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => solicitarEliminar(v)}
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
                                        <td colSpan="7" className="px-4 py-8 text-center text-gray-400">
                                            No hay cotizaciones ni ventas registradas todavía.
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
                /* ================= VISTA CAPTURA / EDICIÓN DE VENTA ================= */
                <form onSubmit={solicitarGuardarCotizacion} className="space-y-5">
                    {/* ENCABEZADO: FECHA, CLIENTE, CONTACTO, VENDEDOR Y PRECIOS EN */}
                    <div className="bg-sky-50/70 p-5 rounded-xl border border-sky-200 shadow-xs space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-sky-200">
                            <h3 className="text-sm font-extrabold text-[#0277bd] uppercase">
                                {editandoVenta
                                    ? `Editando Cotización de Venta ${editandoVenta.folio}`
                                    : 'Nueva Cotización de Venta'}
                            </h3>

                            <div className="flex items-center gap-2">
                                <label className="text-xs font-bold text-slate-700 uppercase">Fecha:</label>
                                <input
                                    type="date"
                                    value={form.fecha}
                                    onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                                    className="rounded-lg border-gray-300 text-xs py-1.5 px-2.5"
                                />
                            </div>
                        </div>

                        {/* FILA CLIENTE + RFC + DIRECCIÓN */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                    Cliente *
                                </label>
                                <select
                                    value={form.cliente_id}
                                    onChange={(e) => handleClienteChange(e.target.value)}
                                    className="w-full rounded-lg border-gray-300 text-xs py-2 focus:border-[#0277bd] focus:ring-[#0277bd]"
                                >
                                    <option value="">-- SELECCIONE CLIENTE --</option>
                                    {clientes.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.id} - {c.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                    RFC
                                </label>
                                <input
                                    type="text"
                                    value={form.rfc}
                                    disabled
                                    className="w-full rounded-lg border-gray-200 bg-gray-100 text-gray-700 text-xs font-mono py-2"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                    Dirección
                                </label>
                                <input
                                    type="text"
                                    value={form.direccion}
                                    disabled
                                    className="w-full rounded-lg border-gray-200 bg-gray-100 text-gray-700 text-xs py-2"
                                />
                            </div>
                        </div>

                        {/* FILA CONTACTO + EMAIL + CELULAR */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                    Contacto
                                </label>
                                <select
                                    value={form.contacto_nombre}
                                    onChange={(e) => handleContactoChange(e.target.value)}
                                    className="w-full rounded-lg border-gray-300 text-xs py-2 focus:border-[#0277bd] focus:ring-[#0277bd]"
                                >
                                    <option value="">
                                        {contactosDisponibles.length > 0
                                            ? '-- Seleccione Contacto --'
                                            : '-- Sin contactos --'}
                                    </option>
                                    {contactosDisponibles.map((ct) => (
                                        <option key={ct.indice} value={ct.nombre}>
                                            {ct.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                    E-Mail Contacto
                                </label>
                                <input
                                    type="text"
                                    value={form.contacto_email}
                                    onChange={(e) => setForm({ ...form, contacto_email: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 bg-white text-gray-700 text-xs py-2"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                    Celular Contacto
                                </label>
                                <input
                                    type="text"
                                    value={form.contacto_celular}
                                    onChange={(e) => setForm({ ...form, contacto_celular: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 bg-white text-gray-700 text-xs py-2"
                                />
                            </div>
                        </div>

                        {/* FILA VENDEDOR + EMAIL + CELULAR + PRECIOS EN */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                    Vendedor
                                </label>
                                <select
                                    value={form.vendedor_id}
                                    onChange={(e) => handleVendedorChange(e.target.value)}
                                    className="w-full rounded-lg border-gray-300 text-xs py-2 focus:border-[#0277bd] focus:ring-[#0277bd]"
                                >
                                    <option value="">-- SELECCIONE --</option>
                                    {empleados.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.id} - {emp.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                    Email Vendedor
                                </label>
                                <input
                                    type="text"
                                    value={form.vendedor_email}
                                    onChange={(e) => setForm({ ...form, vendedor_email: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 bg-white text-gray-700 text-xs py-2"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                    Celular Vendedor
                                </label>
                                <input
                                    type="text"
                                    value={form.vendedor_celular}
                                    onChange={(e) => setForm({ ...form, vendedor_celular: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 bg-white text-gray-700 text-xs py-2"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                    Precios En
                                </label>
                                <select
                                    value={form.moneda}
                                    onChange={(e) => setForm({ ...form, moneda: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 text-xs py-2"
                                >
                                    <option value="MXN">Pesos (MXN)</option>
                                    <option value="USD">Dólares (USD)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* SELECTOR DE ARTÍCULOS (GRID ESTABLE CON ANCHOS GARANTIZADOS) */}
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                            <div className="md:col-span-2" style={{ gridColumn: 'span 2 / span 2' }}>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                    Artículo / Equipo
                                </label>
                                <select
                                    value={articuloSelId}
                                    onChange={(e) => setArticuloSelId(e.target.value)}
                                    style={{ width: '100%' }}
                                    className="w-full rounded-lg border-gray-300 text-xs py-2"
                                >
                                    <option value="">-- Seleccione Artículo --</option>
                                    {articulos.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.nombre} - [{a.area_nombre}] (Stock: {a.stock} | $
                                            {Number(a.precio).toFixed(2)})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-end gap-2">
                                <div style={{ width: '110px', flexShrink: 0 }}>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                        Cantidad
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={cantidadSel}
                                        onChange={(e) => setCantidadSel(e.target.value)}
                                        style={{ width: '100%' }}
                                        className="w-full rounded-lg border-gray-300 text-xs py-2 text-center"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={handleAgregarPrincipal}
                                    style={{ flex: 1 }}
                                    className="py-2 px-4 bg-[#0277bd] text-white rounded-lg text-xs font-bold hover:bg-[#01579b] uppercase whitespace-nowrap"
                                >
                                    + Agregar
                                </button>
                            </div>
                        </div>

                        {artSeleccionadoObj && (
                            <div className="mt-2 text-xs text-gray-600">
                                Existencia actual disponible para venta:{' '}
                                <strong className="text-gray-900">{artSeleccionadoObj.stock}</strong> unidades
                            </div>
                        )}
                    </div>

                    {/* TABLA DE EQUIPOS AGRUPADA POR ÁREA */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full divide-y divide-gray-200 text-xs">
                                <thead className="bg-[#0277bd] text-white">
                                    <tr>
                                        <th className="px-3 py-3 text-center font-bold uppercase w-28">
                                            Cantidad
                                        </th>
                                        <th className="px-3 py-3 text-left font-bold uppercase">Equipo</th>
                                        <th className="px-3 py-3 text-right font-bold uppercase w-36">
                                            Precio Unitario
                                        </th>
                                        <th className="px-3 py-3 text-right font-bold uppercase w-36">
                                            Precio Total
                                        </th>
                                        <th className="px-3 py-3 text-center font-bold uppercase w-24">
                                            Quitar
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {detallesPorArea.length > 0 ? (
                                        detallesPorArea.map((grupo) => (
                                            <React.Fragment key={grupo.area_nombre}>
                                                <tr className="bg-sky-100/80">
                                                    <td colSpan="4" className="px-3 py-2 font-bold text-[#0277bd]">
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <Layers className="w-3.5 h-3.5" />
                                                            ÁREA: {grupo.area_nombre}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-2 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => setModalInsertarArea(grupo)}
                                                            className="px-2.5 py-1 bg-[#0277bd] text-white rounded text-[11px] font-bold hover:bg-[#01579b] whitespace-nowrap"
                                                        >
                                                            + Equipo
                                                        </button>
                                                    </td>
                                                </tr>

                                                {grupo.items.map((item) => {
                                                    const totalFila =
                                                        Number(item.cantidad || 0) *
                                                        Number(item.precio_unitario || 0);

                                                    return (
                                                        <tr key={item.uid} className="hover:bg-gray-50">
                                                            <td className="px-3 py-2 text-center">
                                                                <input
                                                                    type="number"
                                                                    min="1"
                                                                    value={item.cantidad}
                                                                    onChange={(e) =>
                                                                        actualizarFila(
                                                                            item.uid,
                                                                            'cantidad',
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    style={{ width: '80px' }}
                                                                    className="text-center rounded border-gray-300 text-xs py-1"
                                                                />
                                                            </td>
                                                            <td className="px-3 py-2 font-semibold text-gray-800">
                                                                {item.descripcion}
                                                            </td>
                                                            <td className="px-3 py-2 text-right">
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    value={item.precio_unitario}
                                                                    onChange={(e) =>
                                                                        actualizarFila(
                                                                            item.uid,
                                                                            'precio_unitario',
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    style={{ width: '110px' }}
                                                                    className="text-right rounded border-gray-300 text-xs py-1"
                                                                />
                                                            </td>
                                                            <td className="px-3 py-2 text-right font-bold text-gray-900 whitespace-nowrap">
                                                                {formatDinero(totalFila, form.moneda)}
                                                            </td>
                                                            <td className="px-3 py-2 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => eliminarFila(item.uid)}
                                                                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </React.Fragment>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-4 py-8 text-center text-gray-400">
                                                Aún no has agregado artículos a esta venta.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* CONDICIONES COMERCIALES (IZQUIERDA) + TOTALES (DERECHA) */}
                        <div className="bg-gray-50 p-5 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                            <div
                                className="md:col-span-2 space-y-3 text-xs"
                                style={{ gridColumn: 'span 2 / span 2' }}
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                                    <label className="font-bold text-slate-700 uppercase">
                                        Vigencia de la Cotización:
                                    </label>
                                    <input
                                        type="text"
                                        value={form.vigencia}
                                        onChange={(e) => setForm({ ...form, vigencia: e.target.value })}
                                        style={{ width: '100%', gridColumn: 'span 2 / span 2' }}
                                        className="w-full rounded-lg border-gray-300 text-xs py-1.5 px-2.5"
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                                    <label className="font-bold text-slate-700 uppercase">
                                        Forma de Pago:
                                    </label>
                                    <input
                                        type="text"
                                        value={form.forma_pago}
                                        onChange={(e) => setForm({ ...form, forma_pago: e.target.value })}
                                        style={{ width: '100%', gridColumn: 'span 2 / span 2' }}
                                        className="w-full rounded-lg border-gray-300 text-xs py-1.5 px-2.5"
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                                    <label className="font-bold text-slate-700 uppercase">
                                        Tiempo de Entrega:
                                    </label>
                                    <input
                                        type="text"
                                        value={form.tiempo_entrega}
                                        onChange={(e) => setForm({ ...form, tiempo_entrega: e.target.value })}
                                        style={{ width: '100%', gridColumn: 'span 2 / span 2' }}
                                        className="w-full rounded-lg border-gray-300 text-xs py-1.5 px-2.5"
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                                    <label className="font-bold text-slate-700 uppercase">
                                        Tiempo de Garantía:
                                    </label>
                                    <input
                                        type="text"
                                        value={form.tiempo_garantia}
                                        onChange={(e) =>
                                            setForm({ ...form, tiempo_garantia: e.target.value })
                                        }
                                        style={{ width: '100%', gridColumn: 'span 2 / span 2' }}
                                        className="w-full rounded-lg border-gray-300 text-xs py-1.5 px-2.5"
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                                    <label className="font-bold text-slate-700 uppercase">F.O.B.:</label>
                                    <input
                                        type="text"
                                        value={form.fob}
                                        onChange={(e) => setForm({ ...form, fob: e.target.value })}
                                        style={{ width: '100%', gridColumn: 'span 2 / span 2' }}
                                        className="w-full rounded-lg border-gray-300 text-xs py-1.5 px-2.5"
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                                    <label className="font-bold text-slate-700 uppercase">Notas:</label>
                                    <input
                                        type="text"
                                        value={form.notas}
                                        onChange={(e) => setForm({ ...form, notas: e.target.value })}
                                        style={{ width: '100%', gridColumn: 'span 2 / span 2' }}
                                        className="w-full rounded-lg border-gray-300 text-xs py-1.5 px-2.5"
                                    />
                                </div>
                            </div>

                            <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2.5 text-xs">
                                <div className="flex justify-between">
                                    <span className="font-bold text-gray-600">SUB-TOTAL =</span>
                                    <span className="font-bold text-gray-900">
                                        {formatDinero(totales.subtotal, form.moneda)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-gray-600">DESCUENTO =</span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={form.descuento}
                                        onChange={(e) => setForm({ ...form, descuento: e.target.value })}
                                        style={{ width: '110px' }}
                                        className="text-right rounded border-gray-300 text-xs py-1 font-bold"
                                    />
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-bold text-gray-600">IMPORTE =</span>
                                    <span className="font-bold text-gray-900">
                                        {formatDinero(totales.importe, form.moneda)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-bold text-gray-600">I.V.A. (16%) =</span>
                                    <span className="font-bold text-gray-900">
                                        {formatDinero(totales.iva, form.moneda)}
                                    </span>
                                </div>
                                <div className="flex justify-between pt-2 border-t border-gray-200 text-sm">
                                    <span className="font-extrabold text-[#0277bd]">TOTAL =</span>
                                    <span className="font-extrabold text-[#0277bd]">
                                        {formatDinero(totales.total, form.moneda)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* BOTONES FINALES */}
                    <div className="flex justify-end gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                        <button
                            type="button"
                            onClick={() => setModo('consultar')}
                            className="px-5 py-2.5 text-xs font-bold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 uppercase"
                        >
                            Cancelar / Regresar
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2.5 text-xs font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] uppercase shadow-xs"
                        >
                            {editandoVenta ? 'Actualizar Cotización' : 'Guardar Cotización'}
                        </button>
                    </div>
                </form>
            )}

            {/* MODAL PARA INSERTAR EQUIPO EN ÁREA */}
            {modalInsertarArea && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
                        <div className="flex items-center justify-between border-b pb-2">
                            <h4 className="font-bold text-gray-900 text-sm">
                                Insertar Equipo en Área: {modalInsertarArea.area_nombre}
                            </h4>
                            <button
                                type="button"
                                onClick={() => setModalInsertarArea(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-3 text-xs">
                            <div>
                                <label className="block font-bold text-gray-700 uppercase">Equipo</label>
                                <select
                                    value={modalArticuloId}
                                    onChange={(e) => setModalArticuloId(e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                >
                                    <option value="">-- Seleccione Equipo --</option>
                                    {articulos
                                        .filter((a) => String(a.area_id) === String(modalInsertarArea.area_id))
                                        .map((a) => (
                                            <option key={a.id} value={a.id}>
                                                {a.nombre} (Stock: {a.stock} | ${Number(a.precio).toFixed(2)})
                                            </option>
                                        ))}
                                </select>
                            </div>
                            <div>
                                <label className="block font-bold text-gray-700 uppercase">Cantidad</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={modalCantidad}
                                    onChange={(e) => setModalCantidad(e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setModalInsertarArea(null)}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={handleInsertarEnArea}
                                className="px-4 py-2 bg-[#0277bd] text-white rounded-lg text-xs font-bold hover:bg-[#01579b]"
                            >
                                Aceptar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL DE ALERTA / CONFIRMACIÓN INFORMATIVA */}
            {confirmacion && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-gray-100 space-y-4">
                        <div className="flex items-start gap-3">
                            <div
                                className={`p-2.5 rounded-full shrink-0 ${
                                    confirmacion.tipo === 'danger'
                                        ? 'bg-red-100 text-red-600'
                                        : confirmacion.tipo === 'warning'
                                        ? 'bg-amber-100 text-amber-600'
                                        : 'bg-sky-100 text-[#0277bd]'
                                }`}
                            >
                                {confirmacion.tipo === 'info' ? (
                                    <Info className="w-6 h-6" />
                                ) : (
                                    <AlertTriangle className="w-6 h-6" />
                                )}
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-gray-900">
                                    {confirmacion.titulo}
                                </h3>
                                <p className="text-xs text-gray-600 mt-1">{confirmacion.mensaje}</p>
                            </div>
                        </div>

                        <ul className="bg-gray-50 rounded-xl p-3.5 space-y-2 text-xs text-gray-700 border border-gray-200 list-disc pl-5">
                            {confirmacion.puntos.map((punto, idx) => (
                                <li key={idx}>{punto}</li>
                            ))}
                        </ul>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                disabled={procesando}
                                onClick={() => setConfirmacion(null)}
                                className="px-4 py-2 rounded-lg text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                disabled={procesando}
                                onClick={confirmacion.onConfirm}
                                className={`px-5 py-2 rounded-lg text-xs font-bold text-white shadow-xs disabled:opacity-50 ${
                                    confirmacion.tipo === 'danger'
                                        ? 'bg-red-600 hover:bg-red-700'
                                        : confirmacion.tipo === 'warning'
                                        ? 'bg-[#f59e0b] hover:bg-[#d97706]'
                                        : 'bg-[#0277bd] hover:bg-[#01579b]'
                                }`}
                            >
                                {procesando ? 'Procesando...' : confirmacion.botonTexto}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}