import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import {
    Wallet,
    CheckCircle2,
    Clock,
    AlertTriangle,
    FileText,
    Building2,
    Pencil,
    Check,
    X,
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

export default function CuentasPorPagar({ cuentas = [], bancos = [], resumen = {} }) {
    const [filtroEstatus, setFiltroEstatus] = useState('todos');
    const [filtroTipo, setFiltroTipo] = useState('todos');

    // Estado por fila para cambio de estatus (solo filas en estado 'pendiente')
    const [seleccionEstatus, setSeleccionEstatus] = useState({});
    const [seleccionBanco, setSeleccionBanco] = useState({});
    const [procesandoId, setProcesandoId] = useState(null);

    // Edición inline opcional de Factura y Fecha de Vencimiento
    const [editandoMetaId, setEditandoMetaId] = useState(null);
    const [metaForm, setMetaForm] = useState({ factura: '', fecha_vencimiento: '' });

    const cuentasFiltradas = useMemo(() => {
        return cuentas.filter((c) => {
            const pasaEstatus = filtroEstatus === 'todos' || c.estatus_pago === filtroEstatus;
            const pasaTipo = filtroTipo === 'todos' || c.tipo === filtroTipo;
            return pasaEstatus && pasaTipo;
        });
    }, [cuentas, filtroEstatus, filtroTipo]);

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
        cuentasFiltradas,
        ['folio', 'factura', 'proveedor_nombre', 'banco_nombre'],
        15
    );

    const handleCambiarEstatus = (cuenta) => {
        const nuevoEstatus = seleccionEstatus[cuenta.id] || 'pendiente';
        if (nuevoEstatus === 'pendiente') return;

        const bancoId = seleccionBanco[cuenta.id] || '';
        if (nuevoEstatus === 'pagada' && !bancoId) {
            alert('Por favor selecciona el banco de donde saldrá el cargo.');
            return;
        }

        const msg =
            nuevoEstatus === 'pagada'
                ? `¿Confirmar pago de ${cuenta.folio} por ${formatDinero(cuenta.importe, cuenta.moneda)} y generar cargo en el banco seleccionado?`
                : `¿Marcar la orden ${cuenta.folio} como Vencida?`;

        if (!confirm(msg)) return;

        setProcesandoId(cuenta.id);
        router.patch(
            route('administracion.cuentas-por-pagar.estatus', cuenta.id),
            {
                estatus_pago: nuevoEstatus,
                banco_id: nuevoEstatus === 'pagada' ? bancoId : null,
            },
            {
                preserveScroll: true,
                onFinish: () => setProcesandoId(null),
            }
        );
    };

    const abrirEdicionMeta = (c) => {
        setEditandoMetaId(c.id);
        setMetaForm({
            factura: c.factura || '',
            fecha_vencimiento: c.fecha_vencimiento || '',
        });
    };

    const guardarMeta = (id) => {
        router.patch(route('administracion.cuentas-por-pagar.datos', id), metaForm, {
            preserveScroll: true,
            onSuccess: () => setEditandoMetaId(null),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <Wallet className="w-6 h-6 text-[#0277bd]" />
                            Cuentas por Pagar
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Resumen consolidado de Compras Nacionales (MXN) e Internacionales (USD)
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Cuentas por Pagar" />

            {/* TARJETAS KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-gray-500">Por Pagar (MXN)</span>
                        <Clock className="w-4 h-4 text-amber-500" />
                    </div>
                    <p className="text-xl font-extrabold text-amber-600 mt-1">
                        {formatDinero(resumen.saldo_pendiente_mxn, 'MXN')}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                        {resumen.pendientes_count ?? 0} pendientes • {resumen.vencidas_count ?? 0} vencidas
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-purple-200 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-gray-500">Por Pagar (USD)</span>
                        <AlertTriangle className="w-4 h-4 text-purple-600" />
                    </div>
                    <p className="text-xl font-extrabold text-purple-700 mt-1">
                        {formatDinero(resumen.saldo_pendiente_usd, 'USD')}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">Compras Internacionales abiertas</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-gray-500">Pagado (MXN)</span>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="text-xl font-extrabold text-emerald-700 mt-1">
                        {formatDinero(resumen.pagado_mxn, 'MXN')}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">Cargos aplicados a bancos MXN</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-sky-200 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-gray-500">Pagado (USD)</span>
                        <Building2 className="w-4 h-4 text-[#0277bd]" />
                    </div>
                    <p className="text-xl font-extrabold text-[#0277bd] mt-1">
                        {formatDinero(resumen.pagado_usd, 'USD')}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                        {resumen.pagadas_count ?? 0} órdenes pagadas en total
                    </p>
                </div>
            </div>

            {/* BARRA DE FILTROS */}
            <div className="bg-white p-3.5 rounded-xl border border-sky-200 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                    {[
                        { key: 'todos', label: `TODAS (${cuentas.length})` },
                        { key: 'pendiente', label: `PENDIENTES (${resumen.pendientes_count ?? 0})` },
                        { key: 'vencida', label: `VENCIDAS (${resumen.vencidas_count ?? 0})` },
                        { key: 'pagada', label: `PAGADAS (${resumen.pagadas_count ?? 0})` },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setFiltroEstatus(tab.key)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors ${
                                filtroEstatus === tab.key
                                    ? 'bg-[#f59e0b] text-white shadow-xs'
                                    : 'bg-[#0277bd] text-white hover:bg-[#01579b]'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-500 uppercase">Tipo:</span>
                    <select
                        value={filtroTipo}
                        onChange={(e) => setFiltroTipo(e.target.value)}
                        className="rounded-lg border-gray-300 text-xs font-semibold focus:border-[#0277bd] focus:ring-[#0277bd]"
                    >
                        <option value="todos">Nacionales e Internacionales</option>
                        <option value="nacional">Solo Nacionales (MXN)</option>
                        <option value="internacional">Solo Internacionales (USD)</option>
                    </select>
                </div>
            </div>

            {/* TABLA PRINCIPAL */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800">
                        Listado de Cuentas por Pagar ({filtrados.length})
                    </h3>

                    <TableToolbar
                        busqueda={busqueda}
                        setBusqueda={setBusqueda}
                        porPagina={porPagina}
                        setPorPagina={setPorPagina}
                        placeholder="Buscar orden, factura, proveedor o banco..."
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-xs">
                        <thead className="bg-[#0277bd] text-white">
                            <tr>
                                <th className="px-3 py-3 text-left font-bold uppercase">Orden Compra</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Factura</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Fecha Vencimiento</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Proveedor</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Fecha de Pago</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Sub Total</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">IVA</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Importe</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Status</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Saldo</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Acción / Banco</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginados.length > 0 ? (
                                paginados.map((c) => {
                                    const estatusElegido = seleccionEstatus[c.id] || 'pendiente';
                                    const esPendiente = c.estatus_pago === 'pendiente';
                                    const editandoMeta = editandoMetaId === c.id;

                                    return (
                                        <tr key={c.id} className="hover:bg-sky-50/40">
                                            <td className="px-3 py-3 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5">
                                                    <a
                                                        href={c.pdf_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        title="Ver PDF de Orden de Compra"
                                                        className="font-bold text-[#0277bd] hover:underline flex items-center gap-1"
                                                    >
                                                        <FileText className="w-3.5 h-3.5 text-red-500" />
                                                        {c.folio}
                                                    </a>
                                                </div>
                                                <span
                                                    className={`inline-block mt-0.5 px-1.5 py-0.2 rounded text-[10px] font-bold uppercase ${
                                                        c.tipo === 'internacional'
                                                            ? 'bg-purple-100 text-purple-800'
                                                            : 'bg-sky-100 text-sky-800'
                                                    }`}
                                                >
                                                    {c.moneda}
                                                </span>
                                            </td>

                                            {/* FACTURA */}
                                            <td className="px-3 py-3 whitespace-nowrap">
                                                {editandoMeta ? (
                                                    <input
                                                        type="text"
                                                        value={metaForm.factura}
                                                        onChange={(e) =>
                                                            setMetaForm({ ...metaForm, factura: e.target.value })
                                                        }
                                                        placeholder="Núm. Factura"
                                                        className="w-28 rounded border-gray-300 text-xs py-1 px-2"
                                                    />
                                                ) : (
                                                    <span className="font-mono text-gray-700">
                                                        {c.factura || '-'}
                                                    </span>
                                                )}
                                            </td>

                                            {/* FECHA VENCIMIENTO */}
                                            <td className="px-3 py-3 whitespace-nowrap">
                                                {editandoMeta ? (
                                                    <div className="flex items-center gap-1">
                                                        <input
                                                            type="date"
                                                            value={metaForm.fecha_vencimiento}
                                                            onChange={(e) =>
                                                                setMetaForm({
                                                                    ...metaForm,
                                                                    fecha_vencimiento: e.target.value,
                                                                })
                                                            }
                                                            className="rounded border-gray-300 text-xs py-1 px-1.5"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => guardarMeta(c.id)}
                                                            className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                                                            title="Guardar"
                                                        >
                                                            <Check className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditandoMetaId(null)}
                                                            className="p-1 text-gray-500 hover:bg-gray-100 rounded"
                                                            title="Cancelar"
                                                        >
                                                            <X className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="font-mono text-gray-600">
                                                            {c.fecha_vencimiento || '-'}
                                                        </span>
                                                        {esPendiente && (
                                                            <button
                                                                type="button"
                                                                onClick={() => abrirEdicionMeta(c)}
                                                                className="text-gray-400 hover:text-[#0277bd]"
                                                                title="Editar Factura / Vencimiento"
                                                            >
                                                                <Pencil className="w-3 h-3" />
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </td>

                                            {/* PROVEEDOR */}
                                            <td className="px-3 py-3 font-semibold text-gray-800 max-w-[220px]">
                                                {c.proveedor_nombre}
                                            </td>

                                            {/* FECHA DE PAGO */}
                                            <td className="px-3 py-3 whitespace-nowrap font-mono text-gray-600">
                                                {c.fecha_pago || '-'}
                                            </td>

                                            {/* SUB TOTAL */}
                                            <td className="px-3 py-3 text-right whitespace-nowrap text-gray-700">
                                                {formatDinero(c.subtotal, c.moneda)}
                                            </td>

                                            {/* IVA */}
                                            <td className="px-3 py-3 text-right whitespace-nowrap text-gray-500">
                                                {formatDinero(c.iva, c.moneda)}
                                            </td>

                                            {/* IMPORTE */}
                                            <td className="px-3 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                                                {formatDinero(c.importe, c.moneda)}
                                            </td>

                                            {/* STATUS */}
                                            <td className="px-3 py-3 text-center whitespace-nowrap">
                                                {c.estatus_pago === 'pagada' && (
                                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700">
                                                        Pagada
                                                    </span>
                                                )}
                                                {c.estatus_pago === 'vencida' && (
                                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700">
                                                        Vencida
                                                    </span>
                                                )}
                                                {c.estatus_pago === 'pendiente' && (
                                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-700">
                                                        Pendiente
                                                    </span>
                                                )}
                                            </td>

                                            {/* SALDO */}
                                            <td className="px-3 py-3 text-right whitespace-nowrap font-bold">
                                                {c.estatus_pago === 'pagada' ? (
                                                    <span className="text-gray-400">-</span>
                                                ) : (
                                                    <span
                                                        className={
                                                            c.estatus_pago === 'vencida'
                                                                ? 'text-red-600'
                                                                : 'text-amber-700'
                                                        }
                                                    >
                                                        {formatDinero(c.saldo, c.moneda)}
                                                    </span>
                                                )}
                                            </td>

                                            {/* ACCIÓN / SELECT BANCO (Únicamente si es Pendiente) */}
                                            <td className="px-3 py-3 whitespace-nowrap">
                                                {esPendiente ? (
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <select
                                                            value={estatusElegido}
                                                            onChange={(e) =>
                                                                setSeleccionEstatus((prev) => ({
                                                                    ...prev,
                                                                    [c.id]: e.target.value,
                                                                }))
                                                            }
                                                            className="rounded-lg border-gray-300 text-xs py-1 px-2 focus:border-[#0277bd] focus:ring-[#0277bd]"
                                                        >
                                                            <option value="pendiente">Pendiente</option>
                                                            <option value="pagada">Pagada</option>
                                                            <option value="vencida">Vencida</option>
                                                        </select>

                                                        {estatusElegido === 'pagada' && (
                                                            <select
                                                                value={seleccionBanco[c.id] || ''}
                                                                onChange={(e) =>
                                                                    setSeleccionBanco((prev) => ({
                                                                        ...prev,
                                                                        [c.id]: e.target.value,
                                                                    }))
                                                                }
                                                                className="rounded-lg border-gray-300 text-xs py-1 px-2 max-w-[230px] focus:border-[#0277bd] focus:ring-[#0277bd]"
                                                            >
                                                                <option value="">-- Seleccione Banco --</option>
                                                                {bancos.map((b) => (
                                                                    <option key={b.id} value={b.id}>
                                                                        {b.clave} {b.nombre} (Saldo: $
                                                                        {Number(b.saldo || 0).toLocaleString('es-MX', {
                                                                            minimumFractionDigits: 2,
                                                                        })}
                                                                        )
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        )}

                                                        {estatusElegido !== 'pendiente' && (
                                                            <button
                                                                type="button"
                                                                disabled={procesandoId === c.id}
                                                                onClick={() => handleCambiarEstatus(c)}
                                                                className="px-2.5 py-1 bg-[#0277bd] text-white rounded-lg text-xs font-bold hover:bg-[#01579b] disabled:opacity-50"
                                                            >
                                                                Cambiar
                                                            </button>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-[11px] text-gray-500">
                                                        {c.estatus_pago === 'pagada'
                                                            ? c.banco_nombre || 'Pagada'
                                                            : 'Sin acciones (Vencida)'}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="11" className="px-4 py-8 text-center text-gray-400">
                                        No hay cuentas por pagar registradas con los filtros actuales.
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
        </AuthenticatedLayout>
    );
}