import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import {
    CalendarRange,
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
    RotateCcw,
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

const INITIAL_FORM = {
    cliente_id: '',
    rfc: '',
    direccion: '',
    contacto_nombre: '',
    contacto_email: '',
    contacto_celular: '',
    venue_id: '',
    vendedor_id: '',
    vendedor_email: '',
    vigencia: '',
    moneda: 'MXN',
    forma_pago: '',
    notas: '',
    montaje_inicio: '',
    montaje_fin: '',
    ensayos_inicio: '',
    ensayos_fin: '',
    evento_inicio: '',
    evento_fin: '',
    desmontaje_inicio: '',
    desmontaje_fin: '',
    descuento: 0,
};

export default function RentasIndex({
    rentas = [],
    clientes = [],
    venues = [],
    empleados = [],
    articulos = [],
    apartadosActivos = [],
}) {
    const { flash, errors: serverErrors } = usePage().props;

    // 'consultar' | 'formulario'
    const [modo, setModo] = useState('consultar');
    const [editandoRenta, setEditandoRenta] = useState(null);

    // Formulario cabecera
    const [form, setForm] = useState(INITIAL_FORM);
    const [contactosDisponibles, setContactosDisponibles] = useState([]);

    // Selector rápido de artículo
    const [articuloSelId, setArticuloSelId] = useState('');
    const [cantidadSel, setCantidadSel] = useState(1);
    const [diasSel, setDiasSel] = useState(1);

    // Partidas agregadas
    const [detalles, setDetalles] = useState([]);

    // Modal para insertar equipo dentro de un área específica
    const [modalInsertarArea, setModalInsertarArea] = useState(null);
    const [modalArticuloId, setModalArticuloId] = useState('');
    const [modalCantidad, setModalCantidad] = useState(1);
    const [modalDias, setModalDias] = useState(1);

    // Modal de Alerta / Confirmación detallada antes de ejecutar acciones
    const [confirmacion, setConfirmacion] = useState(null);
    const [procesando, setProcesando] = useState(false);

    // Paginación de consulta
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
        rentas,
        ['folio', 'contrato_folio', 'cliente_nombre', 'venue_nombre', 'vendedor_nombre', 'estatus'],
        15
    );

    // Rango global calculado (desde la primera hasta la última fecha ingresada)
    const rangoGlobal = useMemo(() => {
        const campos = [
            form.montaje_inicio,
            form.montaje_fin,
            form.ensayos_inicio,
            form.ensayos_fin,
            form.evento_inicio,
            form.evento_fin,
            form.desmontaje_inicio,
            form.desmontaje_fin,
        ].filter(Boolean);

        if (campos.length === 0) return null;
        const ordenadas = [...campos].sort();
        return {
            inicio: ordenadas[0],
            fin: ordenadas[ordenadas.length - 1],
        };
    }, [
        form.montaje_inicio,
        form.montaje_fin,
        form.ensayos_inicio,
        form.ensayos_fin,
        form.evento_inicio,
        form.evento_fin,
        form.desmontaje_inicio,
        form.desmontaje_fin,
    ]);

    // Calcular disponibilidad de un artículo considerando apartados activos traslapados
    const obtenerDisponibilidadArticulo = (articuloId) => {
        const art = articulos.find((a) => String(a.id) === String(articuloId));
        if (!art) return { stock: 0, apartado: 0, libre: 0 };

        let apartado = 0;
        if (rangoGlobal) {
            const ini = new Date(rangoGlobal.inicio).getTime();
            const fin = new Date(rangoGlobal.fin).getTime();

            apartado = apartadosActivos
                .filter((ap) => {
                    if (String(ap.articulo_id) !== String(articuloId)) return false;
                    const apIni = new Date(ap.fecha_inicio.replace(' ', 'T')).getTime();
                    const apFin = new Date(ap.fecha_fin.replace(' ', 'T')).getTime();
                    return apIni <= fin && apFin >= ini;
                })
                .reduce((acc, ap) => acc + Number(ap.cantidad || 0), 0);
        }

        return {
            stock: Number(art.stock || 0),
            apartado,
            libre: Number(art.stock || 0),
        };
    };

    // Autollenado al seleccionar Cliente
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

    // Autollenado al seleccionar Contacto
    const handleContactoChange = (nombreContacto) => {
        const cont = contactosDisponibles.find((c) => c.nombre === nombreContacto);
        setForm((prev) => ({
            ...prev,
            contacto_nombre: nombreContacto,
            contacto_email: cont ? cont.email : '',
            contacto_celular: cont ? cont.celular : '',
        }));
    };

    // Autollenado al seleccionar Vendedor
    const handleVendedorChange = (vendedorId) => {
        const vend = empleados.find((e) => String(e.id) === String(vendedorId));
        setForm((prev) => ({
            ...prev,
            vendedor_id: vendedorId,
            vendedor_email: vend ? vend.email : '',
        }));
    };

    // Agregar artículo a la tabla
    const agregarPartida = (artId, cant, dias) => {
        const art = articulos.find((a) => String(a.id) === String(artId));
        if (!art) {
            alert('Por favor selecciona un artículo.');
            return false;
        }

        const c = Number(cant);
        const d = parseInt(dias, 10);

        if (c <= 0 || isNaN(c)) {
            alert('Ingresa una cantidad válida mayor a 0.');
            return false;
        }
        if (d <= 0 || isNaN(d)) {
            alert('Ingresa un número de días válido (mínimo 1).');
            return false;
        }

        const disp = obtenerDisponibilidadArticulo(art.id);
        if (c > disp.stock) {
            alert(
                `Aviso de existencia: "${art.nombre}" tiene ${disp.stock} unidades en inventario y estás solicitando ${c}. Puedes guardarlo como cotización, pero necesitarás existencia suficiente para generar el contrato.`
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
                dias: d,
                precio_unitario: Number(art.precio || 0),
            },
        ]);

        return true;
    };

    const handleAgregarPrincipal = () => {
        if (agregarPartida(articuloSelId, cantidadSel, diasSel)) {
            setArticuloSelId('');
            setCantidadSel(1);
            setDiasSel(1);
        }
    };

    const handleInsertarEnArea = () => {
        if (agregarPartida(modalArticuloId, modalCantidad, modalDias)) {
            setModalInsertarArea(null);
            setModalArticuloId('');
            setModalCantidad(1);
            setModalDias(1);
        }
    };

    const actualizarFila = (uid, campo, valor) => {
        setDetalles((prev) =>
            prev.map((item) => {
                if (item.uid !== uid) return item;
                return { ...item, [campo]: valor };
            })
        );
    };

    const eliminarFila = (uid) => {
        setDetalles((prev) => prev.filter((item) => item.uid !== uid));
    };

    // Agrupar detalles por Área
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

    // Cálculos de totales
    const totales = useMemo(() => {
        const subtotal = detalles.reduce(
            (acc, d) => acc + Number(d.cantidad || 0) * Number(d.dias || 0) * Number(d.precio_unitario || 0),
            0
        );
        const desc = Math.min(subtotal, Math.max(0, Number(form.descuento || 0)));
        const importe = subtotal - desc;
        const iva = importe * 0.16;
        const total = importe + iva;
        return { subtotal, descuento: desc, importe, iva, total };
    }, [detalles, form.descuento]);

    const abrirNuevaCotizacion = () => {
        setEditandoRenta(null);
        setForm(INITIAL_FORM);
        setContactosDisponibles([]);
        setDetalles([]);
        setModo('formulario');
    };

    const abrirEditarCotizacion = (r) => {
        const cli = clientes.find((c) => String(c.id) === String(r.cliente_id));
        setContactosDisponibles(cli?.contactos || []);
        setEditandoRenta(r);
        setForm({
            cliente_id: r.cliente_id || '',
            rfc: r.cliente_rfc || '',
            direccion: r.cliente_direccion || '',
            contacto_nombre: r.contacto_nombre || '',
            contacto_email: r.contacto_email || '',
            contacto_celular: r.contacto_celular || '',
            venue_id: r.venue_id || '',
            vendedor_id: r.vendedor_id || '',
            vendedor_email: r.vendedor_email || '',
            vigencia: r.vigencia || '',
            moneda: r.moneda || 'MXN',
            forma_pago: r.forma_pago || '',
            notas: r.notas || '',
            montaje_inicio: r.montaje_inicio || '',
            montaje_fin: r.montaje_fin || '',
            ensayos_inicio: r.ensayos_inicio || '',
            ensayos_fin: r.ensayos_fin || '',
            evento_inicio: r.evento_inicio || '',
            evento_fin: r.evento_fin || '',
            desmontaje_inicio: r.desmontaje_inicio || '',
            desmontaje_fin: r.desmontaje_fin || '',
            descuento: Number(r.descuento || 0),
        });
        setDetalles(
            (r.detalles || []).map((d) => ({
                uid: d.id || Date.now() + Math.random(),
                articulo_id: d.articulo_id,
                area_id: d.area_id,
                area_nombre: d.area_nombre || 'GENERAL',
                descripcion: d.descripcion,
                cantidad: Number(d.cantidad),
                dias: Number(d.dias),
                precio_unitario: Number(d.precio_unitario),
            }))
        );
        setModo('formulario');
    };

    // Solicitar confirmación con alerta explicativa antes de Guardar Cotización
    const solicitarGuardarCotizacion = (e) => {
        e.preventDefault();
        if (!form.cliente_id) {
            alert('Por favor selecciona un Cliente.');
            return;
        }
        if (detalles.length === 0) {
            alert('Agrega al menos un artículo a la cotización.');
            return;
        }

        const rangoTexto = rangoGlobal
            ? `Del ${rangoGlobal.inicio.replace('T', ' ')} al ${rangoGlobal.fin.replace('T', ' ')}`
            : 'Sin fechas definidas aún (deberás capturarlas antes de generar el contrato)';

        setConfirmacion({
            titulo: editandoRenta
                ? `Actualizar Cotización ${editandoRenta.folio}`
                : 'Guardar Nueva Cotización de Renta',
            tipo: 'info',
            mensaje: 'Revisa lo que sucederá al guardar este documento:',
            puntos: [
                'Se guardará con estatus COTIZACIÓN por un total de ' +
                    formatDinero(totales.total, form.moneda) +
                    '.',
                'El inventario NO se descontará todavía hasta que presiones "Generar Contrato".',
                `Periodo de renta detectado: ${rangoTexto}.`,
            ],
            botonTexto: editandoRenta ? 'Sí, Actualizar Cotización' : 'Sí, Guardar Cotización',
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
                        dias: d.dias,
                        precio_unitario: d.precio_unitario,
                    })),
                };

                if (editandoRenta) {
                    router.put(route('rentas.update', editandoRenta.id), payload, {
                        onSuccess: () => {
                            setConfirmacion(null);
                            setModo('consultar');
                        },
                        onFinish: () => setProcesando(false),
                    });
                } else {
                    router.post(route('rentas.store'), payload, {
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

    // Alerta detallada antes de Generar Contrato
    const solicitarGenerarContrato = (renta) => {
        const rangoTexto =
            renta.fecha_salida && renta.fecha_regreso
                ? `desde ${renta.fecha_salida} hasta ${renta.fecha_regreso}`
                : 'SIN FECHAS CAPTURADAS (debes editar la cotización e ingresar fechas primero)';

        setConfirmacion({
            titulo: `Generar Contrato para ${renta.folio}`,
            tipo: 'warning',
            mensaje: `Estás a punto de convertir la cotización ${renta.folio} (${renta.cliente_nombre}) en CONTRATO oficial. Al confirmar ocurrirá lo siguiente:`,
            puntos: [
                `Se DESCONTARÁN del inventario físico las cantidades de los ${renta.detalles.length} renglones de equipo.`,
                `El equipo quedará APARTADO en el calendario de disponibilidad ${rangoTexto}.`,
                'Ya no podrás modificar las partidas de esta cotización y se habilitará el PDF del Contrato.',
            ],
            botonTexto: 'Confirmar y Generar Contrato',
            onConfirm: () => {
                setProcesando(true);
                router.post(
                    route('rentas.generar-contrato', renta.id),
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

    // Alerta detallada antes de Devolver Equipo / Liberar Apartado
    const solicitarDevolverEquipo = (renta) => {
        setConfirmacion({
            titulo: `Registrar Devolución de Equipo (${renta.contrato_folio})`,
            tipo: 'info',
            mensaje: `Al confirmar el regreso del equipo de ${renta.cliente_nombre}:`,
            puntos: [
                'Todas las cantidades descontadas se REINTEGRARÁN al inventario físico disponible.',
                `Se liberará el apartado de fechas (${renta.fecha_salida} al ${renta.fecha_regreso}).`,
                'El estatus del contrato cambiará a DEVUELTA.',
            ],
            botonTexto: 'Sí, Reintegrar Equipo al Inventario',
            onConfirm: () => {
                setProcesando(true);
                router.post(
                    route('rentas.devolver-equipo', renta.id),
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

    // Alerta detallada antes de Copiar Cotización
    const solicitarCopiarCotizacion = (renta) => {
        setConfirmacion({
            titulo: `Copiar Cotización ${renta.folio}`,
            tipo: 'info',
            mensaje: 'Se creará un duplicado independiente de esta cotización:',
            puntos: [
                'Se copiará el cliente, venue, vendedor, fechas y todos los artículos.',
                'La copia nacerá con un nuevo folio y estatus COTIZACIÓN (sin afectar el inventario).',
            ],
            botonTexto: 'Sí, Duplicar Cotización',
            onConfirm: () => {
                setProcesando(true);
                router.post(
                    route('rentas.copiar', renta.id),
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

    // Alerta detallada antes de Eliminar
    const solicitarEliminar = (renta) => {
        setConfirmacion({
            titulo: `Eliminar ${renta.contrato_folio || renta.folio}`,
            tipo: 'danger',
            mensaje: `¿Estás seguro de eliminar este registro de ${renta.cliente_nombre}?`,
            puntos: [
                renta.inventario_descontado
                    ? 'Como este registro ya tiene contrato activo, se REINTEGRARÁ el equipo al inventario y se cancelará el apartado de fechas.'
                    : 'Se eliminará permanentemente esta cotización del sistema.',
            ],
            botonTexto: 'Sí, Eliminar Registro',
            onConfirm: () => {
                setProcesando(true);
                router.delete(route('rentas.destroy', renta.id), {
                    preserveScroll: true,
                    onSuccess: () => setConfirmacion(null),
                    onFinish: () => setProcesando(false),
                });
            },
        });
    };

    const artSeleccionadoObj = articulos.find((a) => String(a.id) === String(articuloSelId));
    const dispSeleccionado = artSeleccionadoObj ? obtenerDisponibilidadArticulo(artSeleccionadoObj.id) : null;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <CalendarRange className="w-6 h-6 text-[#0277bd]" />
                            Módulo de Rentas
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Cotizaciones, Contratos, Apartados por Fecha y Control de Equipo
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
                            Consultar ({rentas.length})
                        </button>
                        <button
                            type="button"
                            onClick={abrirNuevaCotizacion}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold uppercase transition-colors ${
                                modo === 'formulario' && !editandoRenta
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
            <Head title="Rentas" />

            {/* BANNER DE ALERTAS DEL SERVIDOR (ÉXITO / ERRORES DE STOCK) */}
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
                        <p className="font-bold">No se pudo generar el contrato:</p>
                        <p className="mt-1">{serverErrors.contrato}</p>
                    </div>
                </div>
            )}

            {modo === 'consultar' ? (
                /* ================= VISTA CONSULTAR RENTAS ================= */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Cotizaciones y Contratos de Renta ({filtrados.length})
                        </h3>

                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar folio, contrato, cliente, venue..."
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
                                    <th className="px-3 py-3 text-left font-bold uppercase">Cliente / Venue</th>
                                    <th className="px-3 py-3 text-center font-bold uppercase">
                                        Periodo Apartado
                                    </th>
                                    <th className="px-3 py-3 text-right font-bold uppercase">Precio Total</th>
                                    <th className="px-3 py-3 text-center font-bold uppercase">Estatus</th>
                                    <th className="px-3 py-3 text-right font-bold uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginados.length > 0 ? (
                                    paginados.map((r) => (
                                        <tr key={r.id} className="hover:bg-sky-50/50">
                                            {/* FOLIO COTIZACIÓN */}
                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        r.estatus === 'cotizacion'
                                                            ? abrirEditarCotizacion(r)
                                                            : window.open(route('rentas.pdf', r.id), '_blank')
                                                    }
                                                    className="font-bold text-[#0277bd] hover:underline"
                                                >
                                                    {r.folio}
                                                </button>
                                                <div className="text-[11px] text-gray-400">{r.fecha}</div>
                                            </td>

                                            {/* CONTRATO (GENERAR / VER PDF / DEVOLVER) */}
                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                                {r.estatus === 'cotizacion' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => solicitarGenerarContrato(r)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#f59e0b] text-white font-bold hover:bg-[#d97706] shadow-2xs"
                                                    >
                                                        <PackageCheck className="w-3.5 h-3.5" />
                                                        Generar Contrato
                                                    </button>
                                                ) : (
                                                    <div className="flex flex-col items-center gap-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-bold text-gray-800">
                                                                {r.contrato_folio}
                                                            </span>
                                                            <a
                                                                href={route('rentas.pdf', r.id)}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1 text-[#0277bd] font-bold hover:underline"
                                                            >
                                                                <FileText className="w-3.5 h-3.5 text-red-500" />
                                                                PDF
                                                            </a>
                                                        </div>
                                                        {r.estatus === 'contrato' && r.inventario_descontado && (
                                                            <button
                                                                type="button"
                                                                onClick={() => solicitarDevolverEquipo(r)}
                                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold hover:bg-emerald-200"
                                                            >
                                                                <RotateCcw className="w-3 h-3" />
                                                                Devolver Equipo
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </td>

                                            {/* CLIENTE Y VENUE */}
                                            <td className="px-3 py-3">
                                                <div className="font-bold text-gray-900">{r.cliente_nombre}</div>
                                                <div className="text-[11px] text-gray-500">
                                                    Venue: {r.venue_nombre} • Vendedor: {r.vendedor_nombre}
                                                </div>
                                            </td>

                                            {/* PERIODO APARTADO */}
                                            <td className="px-3 py-3 text-center whitespace-nowrap font-mono text-[11px] text-gray-600">
                                                {r.fecha_salida && r.fecha_regreso ? (
                                                    <>
                                                        <div>Sal: {r.fecha_salida}</div>
                                                        <div>Reg: {r.fecha_regreso}</div>
                                                    </>
                                                ) : (
                                                    <span className="text-amber-600 font-sans font-semibold">
                                                        Sin fechas
                                                    </span>
                                                )}
                                            </td>

                                            {/* TOTAL */}
                                            <td className="px-3 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                                                {formatDinero(r.total, r.moneda)}
                                                <div className="text-[10px] text-gray-400">{r.moneda}</div>
                                            </td>

                                            {/* ESTATUS */}
                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                                {r.estatus === 'cotizacion' && (
                                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 uppercase">
                                                        Cotización
                                                    </span>
                                                )}
                                                {r.estatus === 'contrato' && (
                                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 uppercase">
                                                        Contrato (Apartado)
                                                    </span>
                                                )}
                                                {r.estatus === 'devuelta' && (
                                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 uppercase">
                                                        Devuelta
                                                    </span>
                                                )}
                                            </td>

                                            {/* ACCIONES */}
                                            <td className="px-3 py-3 text-right whitespace-nowrap space-x-1">
                                                <a
                                                    href={route('rentas.pdf', r.id)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                    title="Ver PDF"
                                                >
                                                    <FileText className="w-4 h-4" />
                                                </a>
                                                {r.estatus === 'cotizacion' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => abrirEditarCotizacion(r)}
                                                        className="p-1.5 text-[#0277bd] hover:bg-sky-50 rounded-lg"
                                                        title="Editar Cotización"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => solicitarCopiarCotizacion(r)}
                                                    className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg"
                                                    title="Copiar Cotización"
                                                >
                                                    <Copy className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => solicitarEliminar(r)}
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
                                            No hay cotizaciones ni contratos de renta registrados todavía.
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
                /* ================= VISTA CAPTURA / EDICIÓN DE COTIZACIÓN ================= */
                <form onSubmit={solicitarGuardarCotizacion} className="space-y-5">
                    {/* ENCABEZADO: CLIENTE, AUTOLLENADO Y FECHAS/HORAS */}
                    <div className="bg-sky-50/70 p-5 rounded-xl border border-sky-200 shadow-xs space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-sky-200">
                            <h3 className="text-sm font-extrabold text-[#0277bd] uppercase">
                                {editandoRenta
                                    ? `Editando Cotización ${editandoRenta.folio}`
                                    : 'Nueva Cotización de Renta'}
                            </h3>

                            {rangoGlobal && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                                    <CalendarRange className="w-3.5 h-3.5" />
                                    Rango de apartado: {rangoGlobal.inicio.replace('T', ' ')} al{' '}
                                    {rangoGlobal.fin.replace('T', ' ')}
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                            {/* COLUMNA IZQUIERDA (7 COLS): DATOS CLIENTE, CONTACTO, VENUE, VENDEDOR */}
                            <div className="xl:col-span-7 space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-bold text-slate-700 uppercase">
                                            Cliente *
                                        </label>
                                        <select
                                            value={form.cliente_id}
                                            onChange={(e) => handleClienteChange(e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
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
                                        <label className="block text-xs font-bold text-slate-700 uppercase">
                                            RFC
                                        </label>
                                        <input
                                            type="text"
                                            value={form.rfc}
                                            disabled
                                            className="mt-1 block w-full rounded-lg border-gray-200 bg-gray-100 text-gray-700 text-xs font-mono"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase">
                                        Dirección
                                    </label>
                                    <input
                                        type="text"
                                        value={form.direccion}
                                        disabled
                                        className="mt-1 block w-full rounded-lg border-gray-200 bg-gray-100 text-gray-700 text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase">
                                            Contacto
                                        </label>
                                        <select
                                            value={form.contacto_nombre}
                                            onChange={(e) => handleContactoChange(e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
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
                                        <label className="block text-xs font-bold text-slate-700 uppercase">
                                            Email Contacto
                                        </label>
                                        <input
                                            type="text"
                                            value={form.contacto_email}
                                            disabled
                                            className="mt-1 block w-full rounded-lg border-gray-200 bg-gray-100 text-gray-700 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase">
                                            Celular Contacto
                                        </label>
                                        <input
                                            type="text"
                                            value={form.contacto_celular}
                                            disabled
                                            className="mt-1 block w-full rounded-lg border-gray-200 bg-gray-100 text-gray-700 text-xs"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase">
                                            Venue
                                        </label>
                                        <select
                                            value={form.venue_id}
                                            onChange={(e) => setForm({ ...form, venue_id: e.target.value })}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        >
                                            <option value="">-- SELECCIONE VENUE --</option>
                                            {venues.map((v) => (
                                                <option key={v.id} value={v.id}>
                                                    {v.nombre}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase">
                                            Vendedor
                                        </label>
                                        <select
                                            value={form.vendedor_id}
                                            onChange={(e) => handleVendedorChange(e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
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
                                        <label className="block text-xs font-bold text-slate-700 uppercase">
                                            Email Vendedor
                                        </label>
                                        <input
                                            type="text"
                                            value={form.vendedor_email}
                                            disabled
                                            className="mt-1 block w-full rounded-lg border-gray-200 bg-gray-100 text-gray-700 text-xs"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* COLUMNA DERECHA (5 COLS): FECHA/HORA MONTAJE, ENSAYOS, EVENTO, DESMONTAJE */}
                            <div className="xl:col-span-5 bg-white p-3.5 rounded-xl border border-sky-200 space-y-2.5">
                                <div className="grid grid-cols-12 text-[11px] font-bold text-[#0277bd] uppercase border-b border-gray-100 pb-1">
                                    <div className="col-span-3">Etapa</div>
                                    <div className="col-span-4 text-center">Inicio (Fecha/Hora)</div>
                                    <div className="col-span-5 text-center">Fin (Fecha/Hora)</div>
                                </div>

                                {[
                                    { label: 'MONTAJE', ini: 'montaje_inicio', fin: 'montaje_fin' },
                                    { label: 'ENSAYOS', ini: 'ensayos_inicio', fin: 'ensayos_fin' },
                                    { label: 'EVENTO', ini: 'evento_inicio', fin: 'evento_fin' },
                                    { label: 'DESMONTAJE', ini: 'desmontaje_inicio', fin: 'desmontaje_fin' },
                                ].map((etapa) => (
                                    <div key={etapa.label} className="grid grid-cols-12 items-center gap-1.5">
                                        <label className="col-span-3 text-[11px] font-bold text-slate-700">
                                            {etapa.label}:
                                        </label>
                                        <div className="col-span-4">
                                            <input
                                                type="datetime-local"
                                                value={form[etapa.ini]}
                                                onChange={(e) =>
                                                    setForm({ ...form, [etapa.ini]: e.target.value })
                                                }
                                                className="w-full rounded border-gray-300 text-[11px] px-1.5 py-1"
                                            />
                                        </div>
                                        <div className="col-span-5">
                                            <input
                                                type="datetime-local"
                                                value={form[etapa.fin]}
                                                onChange={(e) =>
                                                    setForm({ ...form, [etapa.fin]: e.target.value })
                                                }
                                                className="w-full rounded border-gray-300 text-[11px] px-1.5 py-1"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* FILA DE CONDICIONES COMERCIALES Y NOTAS */}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-sky-200">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase">
                                    Vigencia
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ej. 15 días"
                                    value={form.vigencia}
                                    onChange={(e) => setForm({ ...form, vigencia: e.target.value })}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase">
                                    Precios En
                                </label>
                                <select
                                    value={form.moneda}
                                    onChange={(e) => setForm({ ...form, moneda: e.target.value })}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                >
                                    <option value="MXN">Pesos (MXN)</option>
                                    <option value="USD">Dólares (USD)</option>
                                </select>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 uppercase">
                                    Forma de Pago
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ej. 50% anticipo, 50% contra entrega"
                                    value={form.forma_pago}
                                    onChange={(e) => setForm({ ...form, forma_pago: e.target.value })}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                />
                            </div>
                            <div className="sm:col-span-4">
                                <label className="block text-xs font-bold text-slate-700 uppercase">
                                    Notas
                                </label>
                                <input
                                    type="text"
                                    placeholder="Observaciones adicionales..."
                                    value={form.notas}
                                    onChange={(e) => setForm({ ...form, notas: e.target.value })}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                />
                            </div>
                        </div>
                    </div>

                    {/* SELECTOR DE ARTÍCULOS */}
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                            <div className="md:col-span-6">
                                <label className="block text-xs font-bold text-slate-700 uppercase">
                                    Artículo / Equipo
                                </label>
                                <select
                                    value={articuloSelId}
                                    onChange={(e) => setArticuloSelId(e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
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

                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 uppercase">
                                    Cantidad
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={cantidadSel}
                                    onChange={(e) => setCantidadSel(e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 uppercase">
                                    N. Días
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={diasSel}
                                    onChange={(e) => setDiasSel(e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <button
                                    type="button"
                                    onClick={handleAgregarPrincipal}
                                    className="w-full py-2 px-4 bg-[#0277bd] text-white rounded-lg text-xs font-bold hover:bg-[#01579b] uppercase"
                                >
                                    + Agregar
                                </button>
                            </div>
                        </div>

                        {dispSeleccionado && (
                            <div className="mt-2 text-xs flex flex-wrap gap-4 text-gray-600">
                                <span>
                                    Existencia actual en inventario:{' '}
                                    <strong className="text-gray-900">{dispSeleccionado.stock}</strong>
                                </span>
                                {rangoGlobal && dispSeleccionado.apartado > 0 && (
                                    <span className="text-amber-700 font-semibold">
                                        Nota: Hay {dispSeleccionado.apartado} unidades apartadas en otros eventos
                                        en estas fechas.
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    {/* TABLA DE EQUIPOS AGRUPADA POR ÁREA */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-xs">
                                <thead className="bg-[#0277bd] text-white">
                                    <tr>
                                        <th className="px-3 py-3 text-center font-bold uppercase w-24">
                                            Cantidad
                                        </th>
                                        <th className="px-3 py-3 text-left font-bold uppercase">Equipo</th>
                                        <th className="px-3 py-3 text-right font-bold uppercase w-32">
                                            Precio Unitario
                                        </th>
                                        <th className="px-3 py-3 text-center font-bold uppercase w-24">
                                            N. Días
                                        </th>
                                        <th className="px-3 py-3 text-right font-bold uppercase w-32">
                                            Precio Total
                                        </th>
                                        <th className="px-3 py-3 text-center font-bold uppercase w-20">
                                            Quitar
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {detallesPorArea.length > 0 ? (
                                        detallesPorArea.map((grupo) => (
                                            <React.Fragment key={grupo.area_nombre}>
                                                <tr className="bg-sky-100/80">
                                                    <td colSpan="5" className="px-3 py-2 font-bold text-[#0277bd]">
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <Layers className="w-3.5 h-3.5" />
                                                            ÁREA: {grupo.area_nombre}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-2 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => setModalInsertarArea(grupo)}
                                                            className="px-2 py-0.5 bg-[#0277bd] text-white rounded text-[11px] font-bold hover:bg-[#01579b]"
                                                            title="Insertar equipo en esta área"
                                                        >
                                                            + Equipo
                                                        </button>
                                                    </td>
                                                </tr>

                                                {grupo.items.map((item) => {
                                                    const totalFila =
                                                        Number(item.cantidad || 0) *
                                                        Number(item.dias || 0) *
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
                                                                    className="w-20 text-center rounded border-gray-300 text-xs py-1"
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
                                                                    className="w-28 text-right rounded border-gray-300 text-xs py-1"
                                                                />
                                                            </td>
                                                            <td className="px-3 py-2 text-center">
                                                                <input
                                                                    type="number"
                                                                    min="1"
                                                                    value={item.dias}
                                                                    onChange={(e) =>
                                                                        actualizarFila(
                                                                            item.uid,
                                                                            'dias',
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    className="w-20 text-center rounded border-gray-300 text-xs py-1"
                                                                />
                                                            </td>
                                                            <td className="px-3 py-2 text-right font-bold text-gray-900">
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
                                            <td colSpan="6" className="px-4 py-8 text-center text-gray-400">
                                                Aún no has agregado artículos a esta cotización.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* TOTALES */}
                        <div className="bg-gray-50 p-4 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-end gap-4">
                            <div className="text-xs text-gray-500">
                                <p>
                                    • Al guardar se registra como <strong>Cotización</strong> (no descuenta
                                    inventario).
                                </p>
                                <p>
                                    • Desde <strong>Consultar</strong> podrás presionar{' '}
                                    <strong>Generar Contrato</strong> para apartar el equipo por fechas y
                                    descontarlo del stock.
                                </p>
                            </div>

                            <div className="w-full sm:w-80 space-y-1.5 text-xs">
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
                                        className="w-28 text-right rounded border-gray-300 text-xs py-1 font-bold"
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
                                <div className="flex justify-between pt-1.5 border-t border-gray-300 text-sm">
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
                            {editandoRenta ? 'Actualizar Cotización' : 'Guardar Cotización'}
                        </button>
                    </div>
                </form>
            )}

            {/* MODAL PARA INSERTAR EQUIPO EN UN ÁREA ESPECÍFICA */}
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
                            <div className="grid grid-cols-2 gap-3">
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
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase">N. Días</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={modalDias}
                                        onChange={(e) => setModalDias(e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-xs"
                                    />
                                </div>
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

            {/* MODAL DE ALERTA / CONFIRMACIÓN INFORMATIVA PARA EL USUARIO */}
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