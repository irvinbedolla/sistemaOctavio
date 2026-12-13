import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import {
    Wallet,
    Plus,
    FileText,
    Mail,
    TrendingUp,
    Pencil,
    Trash2,
    X,
    Check,
    Ban,
    Search,
    Paperclip,
    DollarSign,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const MESES = [
    { value: 1, label: 'Enero' },
    { value: 2, label: 'Febrero' },
    { value: 3, label: 'Marzo' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Mayo' },
    { value: 6, label: 'Junio' },
    { value: 7, label: 'Julio' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Septiembre' },
    { value: 10, label: 'Octubre' },
    { value: 11, label: 'Noviembre' },
    { value: 12, label: 'Diciembre' },
];

const moneda = (valor) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(valor || 0));

export default function CajaChica({
        movimientos = [],
        incrementos = [],
        empleados = [],
        proveedores = [],
        resumen = {},
        periodoTexto = '',
        fechaCorte = '',
        filtros = { mes: new Date().getMonth() + 1, anio: new Date().getFullYear() },
}) {

    const { auth } = usePage().props;
    const sucursalActual = (auth.sucursales || []).find(
        (s) => Number(s.id) === Number(auth.sucursal_activa_id)
    );

    const [mesFiltro, setMesFiltro] = useState(filtros.mes);
    const [anioFiltro, setAnioFiltro] = useState(filtros.anio);

    // Modales
    const [modalGastoOpen, setModalGastoOpen] = useState(false);
    const [editandoGastoId, setEditandoGastoId] = useState(null);
    const [modalIncrementoOpen, setModalIncrementoOpen] = useState(false);
    const [modalCorreoOpen, setModalCorreoOpen] = useState(false);
    const [editandoSaldoInicial, setEditandoSaldoInicial] = useState(false);

    const aniosDisponibles = useMemo(() => {
        const actual = new Date().getFullYear();
        return [actual - 2, actual - 1, actual, actual + 1];
    }, []);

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
        movimientos,
        ['fecha', 'proveedor', 'factura', 'material', 'encargado'],
        15
    );

    // Formulario Gasto
    const formGasto = useForm({
        fecha: new Date().toISOString().slice(0, 10),
        proveedor: '',
        factura: '',
        material: '',
        empleado_id: '',
        importe: '',
        iva: '0',
        ieps: '0',
        comprobante: null,
    });

    const totalCalculado = useMemo(() => {
        const imp = parseFloat(formGasto.data.importe) || 0;
        const iva = parseFloat(formGasto.data.iva) || 0;
        const ieps = parseFloat(formGasto.data.ieps) || 0;
        return (imp + iva + ieps).toFixed(2);
    }, [formGasto.data.importe, formGasto.data.iva, formGasto.data.ieps]);

    // Formulario Saldo Inicial
    const formSaldo = useForm({
        mes: filtros.mes,
        anio: filtros.anio,
        cantidad: resumen.saldo_inicial || 0,
    });

    // Formulario Incremento
    const formIncremento = useForm({
        fecha: new Date().toISOString().slice(0, 10),
        cantidad: '',
        motivo: '',
    });

    // Formulario Correo
    const formCorreo = useForm({
        mes: filtros.mes,
        anio: filtros.anio,
        correo: '',
    });

    const consultarPeriodo = (e) => {
        e.preventDefault();
        router.get(
            route('administracion.caja-chica.index'),
            { mes: mesFiltro, anio: anioFiltro },
            { preserveState: true, preserveScroll: true }
        );
    };

    const abrirNuevoGasto = () => {
        setEditandoGastoId(null);
        formGasto.reset();
        formGasto.setData({
            fecha: new Date().toISOString().slice(0, 10),
            proveedor: '',
            factura: '',
            material: '',
            empleado_id: '',
            importe: '',
            iva: '0',
            ieps: '0',
            comprobante: null,
        });
        setModalGastoOpen(true);
    };

    const abrirEditarGasto = (mov) => {
        setEditandoGastoId(mov.id);
        formGasto.setData({
            fecha: mov.fecha,
            proveedor: mov.proveedor === 'S/P' ? '' : mov.proveedor,
            factura: mov.factura === 'S/F' ? '' : mov.factura,
            material: mov.material,
            empleado_id: mov.empleado_id || '',
            importe: mov.importe,
            iva: mov.iva,
            ieps: mov.ieps,
            comprobante: null,
        });
        setModalGastoOpen(true);
    };

    const submitGasto = (e) => {
        e.preventDefault();
        if (editandoGastoId) {
            formGasto.post(route('administracion.caja-chica.update', editandoGastoId), {
                forceFormData: true,
                onSuccess: () => setModalGastoOpen(false),
            });
        } else {
            formGasto.post(route('administracion.caja-chica.store'), {
                forceFormData: true,
                onSuccess: () => setModalGastoOpen(false),
            });
        }
    };

    const eliminarGasto = (mov) => {
        if (confirm(`¿Eliminar el gasto "${mov.material}" por ${moneda(mov.total)}?`)) {
            router.delete(route('administracion.caja-chica.destroy', mov.id), {
                preserveScroll: true,
            });
        }
    };

    const calcularIva16 = () => {
        const imp = parseFloat(formGasto.data.importe) || 0;
        formGasto.setData('iva', (imp * 0.16).toFixed(2));
    };

    const submitSaldoInicial = (e) => {
        e.preventDefault();
        formSaldo.setData({
            ...formSaldo.data,
            mes: filtros.mes,
            anio: filtros.anio,
        });
        router.post(
            route('administracion.caja-chica.fondo-inicial'),
            { mes: filtros.mes, anio: filtros.anio, cantidad: formSaldo.data.cantidad },
            {
                preserveScroll: true,
                onSuccess: () => setEditandoSaldoInicial(false),
            }
        );
    };

    const submitIncremento = (e) => {
        e.preventDefault();
        formIncremento.post(route('administracion.caja-chica.incrementos.store'), {
            preserveScroll: true,
            onSuccess: () => {
                formIncremento.reset();
                setModalIncrementoOpen(false);
            },
        });
    };

    const cambiarEstatusIncremento = (id, estatus) => {
        router.patch(
            route('administracion.caja-chica.incrementos.estatus', id),
            { estatus },
            { preserveScroll: true }
        );
    };

    const submitCorreo = (e) => {
        e.preventDefault();
        formCorreo.post(route('administracion.caja-chica.enviar-correo'), {
            preserveScroll: true,
            onSuccess: () => {
                formCorreo.reset('correo');
                setModalCorreoOpen(false);
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <Wallet className="w-6 h-6 text-[#0277bd]" />
                            Caja Chica {sucursalActual ? `— ${sucursalActual.nombre}` : ''}
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Periodo activo: <strong>{periodoTexto}</strong> • Fecha de corte: <strong>{fechaCorte}</strong>
                        </p>
                    </div>

                    {/* Botones de Acción Principales */}
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={abrirNuevoGasto}
                            className="inline-flex items-center gap-1.5 bg-[#0277bd] hover:bg-[#01579b] text-white px-3.5 py-2 rounded-lg text-xs font-bold shadow-xs transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Agregar Gasto
                        </button>

                        <button
                            type="button"
                            onClick={() => setModalIncrementoOpen(true)}
                            className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold shadow-xs transition-colors"
                        >
                            <TrendingUp className="w-4 h-4" />
                            Solicitar Incremento
                        </button>

                        <a
                            href={route('administracion.caja-chica.pdf', {
                                mes: filtros.mes,
                                anio: filtros.anio,
                            })}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold shadow-xs transition-colors"
                        >
                            <FileText className="w-4 h-4" />
                            Generar PDF
                        </a>

                        <button
                            type="button"
                            onClick={() => {
                                formCorreo.setData({
                                    mes: filtros.mes,
                                    anio: filtros.anio,
                                    correo: '',
                                });
                                setModalCorreoOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold shadow-xs transition-colors"
                        >
                            <Mail className="w-4 h-4" />
                            Enviar Correo
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Caja Chica" />

            {/* BARRA DE FILTRO POR MES Y AÑO */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <form onSubmit={consultarPeriodo} className="flex flex-wrap items-center gap-3">
                    <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase">Mes</label>
                        <select
                            value={mesFiltro}
                            onChange={(e) => setMesFiltro(Number(e.target.value))}
                            className="mt-0.5 rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                        >
                            {MESES.map((m) => (
                                <option key={m.value} value={m.value}>
                                    {m.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase">Año</label>
                        <select
                            value={anioFiltro}
                            onChange={(e) => setAnioFiltro(Number(e.target.value))}
                            className="mt-0.5 rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                        >
                            {aniosDisponibles.map((a) => (
                                <option key={a} value={a}>
                                    {a}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                        >
                            <Search className="w-4 h-4" />
                            Consultar
                        </button>
                    </div>
                </form>

                {/* Saldo Inicial Editable del Periodo */}
                <div className="bg-sky-50/70 border border-sky-200 rounded-xl px-4 py-2.5 flex items-center gap-3">
                    <div>
                        <span className="block text-[11px] font-bold text-[#01579b] uppercase">
                            Saldo Inicial ({periodoTexto})
                        </span>
                        {editandoSaldoInicial ? (
                            <form onSubmit={submitSaldoInicial} className="flex items-center gap-2 mt-1">
                                <input
                                    type="number"
                                    step="0.01"
                                    value={formSaldo.data.cantidad}
                                    onChange={(e) => formSaldo.setData('cantidad', e.target.value)}
                                    className="w-32 rounded-lg border-gray-300 text-sm py-1 px-2"
                                    autoFocus
                                />
                                <button
                                    type="submit"
                                    className="px-2.5 py-1 bg-[#0277bd] text-white text-xs font-bold rounded-lg hover:bg-[#01579b]"
                                >
                                    Guardar
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditandoSaldoInicial(false)}
                                    className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-lg"
                                >
                                    Cancelar
                                </button>
                            </form>
                        ) : (
                            <div className="flex items-center gap-2">
                                <span className="text-lg font-extrabold text-gray-900">
                                    {moneda(resumen.saldo_inicial)}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        formSaldo.setData('cantidad', resumen.saldo_inicial || 0);
                                        setEditandoSaldoInicial(true);
                                    }}
                                    title="Editar saldo inicial del periodo"
                                    className="p-1 text-[#0277bd] hover:bg-sky-100 rounded-lg"
                                >
                                    <Pencil className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* TARJETAS KPI RESUMEN */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-500 uppercase">Saldo Inicial</p>
                    <p className="text-xl font-extrabold text-gray-900 mt-1">
                        {moneda(resumen.saldo_inicial)}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-500 uppercase">Incrementos Aprobados</p>
                        {resumen.incrementos_pendientes > 0 && (
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 rounded-full">
                                {resumen.incrementos_pendientes} pendiente(s)
                            </span>
                        )}
                    </div>
                    <p className="text-xl font-extrabold text-emerald-600 mt-1">
                        +{moneda(resumen.incrementos_aprobados)}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-500 uppercase">Total Gastado</p>
                    <p className="text-xl font-extrabold text-red-600 mt-1">
                        -{moneda(resumen.total_gastos)}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-500 uppercase">Saldo Disponible</p>
                    <p
                        className={`text-xl font-extrabold mt-1 ${
                            Number(resumen.saldo_disponible) >= 0 ? 'text-[#0277bd]' : 'text-red-600'
                        }`}
                    >
                        {moneda(resumen.saldo_disponible)}
                    </p>
                </div>
            </div>

            {/* TABLA DE MOVIMIENTOS DE CAJA CHICA */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-xs mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800">
                        Consulta de Caja Chica ({filtrados.length})
                    </h3>

                    <TableToolbar
                        busqueda={busqueda}
                        setBusqueda={setBusqueda}
                        porPagina={porPagina}
                        setPorPagina={setPorPagina}
                        placeholder="Buscar proveedor, factura, material o encargado..."
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-xs">
                        <thead className="bg-[#0277bd] text-white">
                            <tr>
                                <th className="px-3 py-3 text-left font-bold uppercase">Fecha</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Proveedor</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Factura</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Material / Concepto</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Encargado Compra</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Importe</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">IVA</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">IEPS</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Total</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Saldo</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {paginados.length > 0 ? (
                                paginados.map((mov) => (
                                    <tr key={mov.id} className="hover:bg-sky-50/40 transition-colors">
                                        <td className="px-3 py-3 whitespace-nowrap font-mono text-gray-700">
                                            {mov.fecha}
                                        </td>
                                        <td className="px-3 py-3 font-semibold text-gray-800">
                                            {mov.proveedor}
                                        </td>
                                        <td className="px-3 py-3 font-mono text-gray-600">{mov.factura}</td>
                                        <td className="px-3 py-3 text-gray-800 max-w-xs">{mov.material}</td>
                                        <td className="px-3 py-3 text-gray-700">{mov.encargado}</td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap">
                                            {moneda(mov.importe)}
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap text-gray-500">
                                            {moneda(mov.iva)}
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap text-gray-500">
                                            {moneda(mov.ieps)}
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                                            {moneda(mov.total)}
                                        </td>
                                        <td
                                            className={`px-3 py-3 text-right whitespace-nowrap font-bold ${
                                                mov.saldo_acumulado >= 0
                                                    ? 'text-[#0277bd]'
                                                    : 'text-red-600'
                                            }`}
                                        >
                                            {moneda(mov.saldo_acumulado)}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-center">
                                            <div className="inline-flex items-center gap-1">
                                                {mov.comprobante_url && (
                                                    <a
                                                        href={mov.comprobante_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        title="Ver comprobante adjunto"
                                                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                                                    >
                                                        <Paperclip className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => abrirEditarGasto(mov)}
                                                    title="Editar gasto"
                                                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => eliminarGasto(mov)}
                                                    title="Eliminar gasto"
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
                                    <td colSpan="11" className="px-4 py-8 text-center text-sm text-gray-400">
                                        No hay gastos de caja chica registrados en {periodoTexto} para esta sucursal.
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

            {/* HISTORIAL DE SOLICITUDES DE INCREMENTO DEL PERIODO */}
            {incrementos.length > 0 && (
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-xs">
                    <h3 className="text-base font-bold text-gray-800 mb-3">
                        Solicitudes de Incremento ({periodoTexto})
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-xs">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-3 py-2 text-left font-bold text-gray-500 uppercase">Fecha</th>
                                    <th className="px-3 py-2 text-left font-bold text-gray-500 uppercase">Solicitante</th>
                                    <th className="px-3 py-2 text-left font-bold text-gray-500 uppercase">Motivo</th>
                                    <th className="px-3 py-2 text-right font-bold text-gray-500 uppercase">Cantidad</th>
                                    <th className="px-3 py-2 text-center font-bold text-gray-500 uppercase">Estatus</th>
                                    <th className="px-3 py-2 text-right font-bold text-gray-500 uppercase">Autorizar</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {incrementos.map((inc) => (
                                    <tr key={inc.id}>
                                        <td className="px-3 py-2.5 font-mono">{inc.fecha}</td>
                                        <td className="px-3 py-2.5">{inc.usuario?.name || '-'}</td>
                                        <td className="px-3 py-2.5">{inc.motivo}</td>
                                        <td className="px-3 py-2.5 text-right font-bold">
                                            {moneda(inc.cantidad)}
                                        </td>
                                        <td className="px-3 py-2.5 text-center">
                                            <span
                                                className={`px-2 py-0.5 rounded-full font-semibold ${
                                                    inc.estatus === 'aprobado'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : inc.estatus === 'rechazado'
                                                        ? 'bg-red-100 text-red-800'
                                                        : 'bg-amber-100 text-amber-800'
                                                }`}
                                            >
                                                {inc.estatus.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2.5 text-right">
                                            <div className="inline-flex gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => cambiarEstatusIncremento(inc.id, 'aprobado')}
                                                    title="Aprobar incremento"
                                                    className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                                                >
                                                    <Check className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => cambiarEstatusIncremento(inc.id, 'rechazado')}
                                                    title="Rechazar incremento"
                                                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                                                >
                                                    <Ban className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* MODAL 1: REGISTRAR / EDITAR GASTO DE CAJA CHICA */}
            {modalGastoOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <DollarSign className="w-5 h-5 text-[#0277bd]" />
                                {editandoGastoId ? 'Editar Gasto de Caja Chica' : 'Registrar Gasto de Caja Chica'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalGastoOpen(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={submitGasto} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Fecha *</label>
                                    <input
                                        type="date"
                                        value={formGasto.data.fecha}
                                        onChange={(e) => formGasto.setData('fecha', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">
                                        Factura / Ticket
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Ej: 3322 o S/F"
                                        value={formGasto.data.factura}
                                        onChange={(e) => formGasto.setData('factura', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Proveedor</label>
                                    <select
                                        value={formGasto.data.proveedor}
                                        onChange={(e) => formGasto.setData('proveedor', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    >
                                        <option value="">Seleccione proveedor (o S/P)</option>
                                        {proveedores.map((prov) => (
                                            <option key={prov.id} value={prov.nombre}>
                                                {prov.nombre} {prov.rfc ? `(${prov.rfc})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">
                                        Persona Asignada / Encargado
                                    </label>
                                    <select
                                        value={formGasto.data.empleado_id}
                                        onChange={(e) => formGasto.setData('empleado_id', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    >
                                        <option value="">Seleccione empleado</option>
                                        {empleados.map((emp) => (
                                            <option key={emp.id} value={emp.id}>
                                                {emp.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Material / Concepto del Gasto *
                                </label>
                                <textarea
                                    rows={2}
                                    placeholder="Descripción detallada de la compra o gasto"
                                    value={formGasto.data.material}
                                    onChange={(e) => formGasto.setData('material', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 p-3 rounded-xl">
                                <div>
                                    <label className="block text-[11px] font-bold text-gray-700 uppercase">
                                        Importe *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formGasto.data.importe}
                                        onChange={(e) => formGasto.setData('importe', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                        required
                                    />
                                </div>

                                <div>
                                    <div className="flex items-center justify-between">
                                        <label className="block text-[11px] font-bold text-gray-700 uppercase">
                                            IVA
                                        </label>
                                        <button
                                            type="button"
                                            onClick={calcularIva16}
                                            className="text-[10px] font-bold text-[#0277bd] hover:underline"
                                        >
                                            +16%
                                        </button>
                                    </div>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formGasto.data.iva}
                                        onChange={(e) => formGasto.setData('iva', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-gray-700 uppercase">IEPS</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formGasto.data.ieps}
                                        onChange={(e) => formGasto.setData('ieps', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-[#0277bd] uppercase">
                                        Total
                                    </label>
                                    <input
                                        type="text"
                                        readOnly
                                        value={`$${totalCalculado}`}
                                        className="mt-1 block w-full rounded-lg border-sky-200 bg-sky-50 font-bold text-[#01579b] text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Comprobante / Ticket (Opcional - JPG, PNG o PDF)
                                </label>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.pdf"
                                    onChange={(e) => formGasto.setData('comprobante', e.target.files[0])}
                                    className="mt-1 block w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-[#0277bd]"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setModalGastoOpen(false)}
                                    className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={formGasto.processing}
                                    className="px-4 py-2 text-sm font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50"
                                >
                                    {editandoGastoId ? 'Actualizar Gasto' : 'Guardar Gasto'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: SOLICITAR INCREMENTO */}
            {modalIncrementoOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-amber-600" />
                                Solicitar Incremento de Caja Chica
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalIncrementoOpen(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={submitIncremento} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Fecha *</label>
                                <input
                                    type="date"
                                    value={formIncremento.data.fecha}
                                    onChange={(e) => formIncremento.setData('fecha', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Cantidad Solicitada *
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="1"
                                    placeholder="0.00"
                                    value={formIncremento.data.cantidad}
                                    onChange={(e) => formIncremento.setData('cantidad', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Motivo *</label>
                                <textarea
                                    rows={3}
                                    placeholder="Ej: Reposición de fondo semanal / Compra urgente de insumos"
                                    value={formIncremento.data.motivo}
                                    onChange={(e) => formIncremento.setData('motivo', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    required
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setModalIncrementoOpen(false)}
                                    className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={formIncremento.processing}
                                    className="px-4 py-2 text-sm font-bold text-white bg-amber-600 rounded-lg hover:bg-amber-700 disabled:opacity-50"
                                >
                                    Solicitar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 3: ENVIAR REPORTE POR CORREO */}
            {modalCorreoOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Mail className="w-5 h-5 text-emerald-600" />
                                Enviar Corte de Caja Chica por Correo
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalCorreoOpen(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={submitCorreo} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">
                                        Mes del Periodo *
                                    </label>
                                    <select
                                        value={formCorreo.data.mes}
                                        onChange={(e) => formCorreo.setData('mes', Number(e.target.value))}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    >
                                        {MESES.map((m) => (
                                            <option key={m.value} value={m.value}>
                                                {m.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">
                                        Año *
                                    </label>
                                    <select
                                        value={formCorreo.data.anio}
                                        onChange={(e) => formCorreo.setData('anio', Number(e.target.value))}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    >
                                        {aniosDisponibles.map((a) => (
                                            <option key={a} value={a}>
                                                {a}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Correo Electrónico Destino *
                                </label>
                                <input
                                    type="email"
                                    placeholder="administracion@empresa.com"
                                    value={formCorreo.data.correo}
                                    onChange={(e) => formCorreo.setData('correo', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    required
                                />
                                {formCorreo.errors.correo && (
                                    <p className="text-red-500 text-xs mt-1">{formCorreo.errors.correo}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setModalCorreoOpen(false)}
                                    className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={formCorreo.processing}
                                    className="px-4 py-2 text-sm font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                                >
                                    {formCorreo.processing ? 'Enviando...' : 'Enviar PDF por Correo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}