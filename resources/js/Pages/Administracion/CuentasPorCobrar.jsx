import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import {
    ArrowDownCircle,
    CheckCircle2,
    Landmark,
    X,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const formatDinero = (valor) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(
        Number(valor || 0)
    );

export default function PorCobrarIndex({ cuentas = [], bancos = [], resumen = {} }) {
    const { flash, errors } = usePage().props;

    const [filtroEstatus, setFiltroEstatus] = useState('todos');
    const [modalCuenta, setModalCuenta] = useState(null);
    const [formPago, setFormPago] = useState({
        estatus: 'pendiente',
        banco_id: '',
        fecha_pago: new Date().toISOString().slice(0, 10),
        factura_folio: '',
        fecha_factura: '',
    });
    const [procesando, setProcesando] = useState(false);

    const cuentasFiltradasEstatus = cuentas.filter((c) =>
        filtroEstatus === 'todos' ? true : c.estatus === filtroEstatus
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
        cuentasFiltradasEstatus,
        ['contrato', 'factura', 'cliente', 'evento', 'tipo', 'estatus'],
        15
    );

    const abrirModalEstatus = (cuenta) => {
        setModalCuenta(cuenta);
        setFormPago({
            estatus: cuenta.estatus || 'pendiente',
            banco_id: cuenta.banco_id || (bancos[0]?.id ?? ''),
            fecha_pago: cuenta.fecha_pago || new Date().toISOString().slice(0, 10),
            factura_folio: cuenta.factura || '',
            fecha_factura: cuenta.fecha_factura || '',
        });
    };

    const guardarCambioEstatus = (e) => {
        e.preventDefault();
        setProcesando(true);
        router.post(
            route('administracion.por-cobrar.actualizar-estatus'),
            {
                tipo: modalCuenta.tipo,
                id: modalCuenta.id,
                ...formPago,
            },
            {
                preserveScroll: true,
                onSuccess: () => setModalCuenta(null),
                onFinish: () => setProcesando(false),
            }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <ArrowDownCircle className="w-6 h-6 text-[#0277bd]" />
                        Cuentas por Cobrar
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Seguimiento de cobranza de contratos de Ventas y Rentas
                    </p>
                </div>
            }
        >
            <Head title="Cuentas por Cobrar" />

            {flash?.success && (
                <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>{flash.success}</span>
                </div>
            )}

            {/* TARJETAS KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">Total Por Cobrar</p>
                    <p className="text-xl font-extrabold text-red-600 mt-1">
                        {formatDinero(resumen.total_por_cobrar)}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">Pendientes</p>
                    <p className="text-xl font-extrabold text-amber-600 mt-1">
                        {formatDinero(resumen.total_pendiente)}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">Vencidas</p>
                    <p className="text-xl font-extrabold text-rose-700 mt-1">
                        {formatDinero(resumen.total_vencido)}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">Cobrado (Pagadas)</p>
                    <p className="text-xl font-extrabold text-emerald-600 mt-1">
                        {formatDinero(resumen.total_cobrado)}
                    </p>
                </div>
            </div>

            {/* TABLA PRINCIPAL */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                    <div className="flex flex-wrap gap-1.5">
                        {[
                            { key: 'todos', label: 'Todos' },
                            { key: 'pendiente', label: 'Pendientes' },
                            { key: 'vencida', label: 'Vencidas' },
                            { key: 'pagada', label: 'Pagadas' },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setFiltroEstatus(tab.key)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                    filtroEstatus === tab.key
                                        ? 'bg-[#0277bd] text-white'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <TableToolbar
                        busqueda={busqueda}
                        setBusqueda={setBusqueda}
                        porPagina={porPagina}
                        setPorPagina={setPorPagina}
                        placeholder="Buscar contrato, factura, cliente..."
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-xs">
                        <thead className="bg-[#0277bd] text-white">
                            <tr>
                                <th className="px-3 py-3 text-center font-bold uppercase">Contrato</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Fecha Contrato</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Factura</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Fecha Factura</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Cliente</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Evento</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Subtotal</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">I.V.A.</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Total</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Fecha Pago</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Estatus</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Saldo</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginados.length > 0 ? (
                                paginados.map((c) => (
                                    <tr key={c.uid} className="hover:bg-sky-50/50">
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                            <div className="font-bold text-gray-900">{c.contrato}</div>
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-100 text-[#0277bd] font-bold">
                                                {c.tipo}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap text-gray-600">
                                            {c.fecha_contrato || '-'}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap font-mono text-gray-700">
                                            {c.factura || '-'}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap text-gray-600">
                                            {c.fecha_factura || '-'}
                                        </td>
                                        <td className="px-3 py-3 font-bold text-gray-900">
                                            {c.cliente}
                                        </td>
                                        <td className="px-3 py-3 text-gray-600">{c.evento || '-'}</td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap text-gray-700">
                                            {formatDinero(c.subtotal)}
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap text-gray-600">
                                            {c.factura ? formatDinero(c.iva) : '-'}
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                                            {formatDinero(c.total)}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap text-gray-600">
                                            <div>{c.fecha_pago || '-'}</div>
                                            {c.banco_nombre && (
                                                <div className="text-[10px] text-emerald-700 font-semibold">
                                                    {c.banco_nombre}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => abrirModalEstatus(c)}
                                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase cursor-pointer transition-opacity hover:opacity-80 ${
                                                    c.estatus === 'pagada'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : c.estatus === 'vencida'
                                                        ? 'bg-red-100 text-red-700'
                                                        : 'bg-amber-100 text-amber-800'
                                                }`}
                                                title="Clic para cambiar estatus o registrar pago"
                                            >
                                                {c.estatus === 'pagada'
                                                    ? 'Pagada'
                                                    : c.estatus === 'vencida'
                                                    ? 'Vencida'
                                                    : 'Pendiente'}
                                            </button>
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap font-extrabold text-red-600">
                                            {c.saldo > 0 ? formatDinero(c.saldo) : '$0.00'}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="12" className="px-4 py-8 text-center text-gray-400">
                                        No hay contratos pendientes o registrados en cobranza.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot className="bg-gray-50 border-t-2 border-gray-200">
                            <tr>
                                <td colSpan="11" className="px-3 py-3 text-right font-extrabold text-gray-700 uppercase">
                                    Por Cobrar:
                                </td>
                                <td className="px-3 py-3 text-right font-extrabold text-sm text-red-600 whitespace-nowrap">
                                    {formatDinero(resumen.total_por_cobrar)}
                                </td>
                            </tr>
                        </tfoot>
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

            {/* MODAL ACTUALIZAR ESTATUS / REGISTRAR COBRO EN BANCO */}
            {modalCuenta && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100 space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                            <div>
                                <h3 className="text-base font-extrabold text-gray-900">
                                    Actualizar Cobranza ({modalCuenta.contrato})
                                </h3>
                                <p className="text-xs text-gray-500">{modalCuenta.cliente}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalCuenta(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={guardarCambioEstatus} className="space-y-3 text-xs">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        No. Factura (Opcional)
                                    </label>
                                    <input
                                        type="text"
                                        value={formPago.factura_folio}
                                        onChange={(e) =>
                                            setFormPago({ ...formPago, factura_folio: e.target.value })
                                        }
                                        placeholder="Ej. F-1045"
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-gray-700 uppercase mb-1">
                                        Fecha Factura
                                    </label>
                                    <input
                                        type="date"
                                        value={formPago.fecha_factura}
                                        onChange={(e) =>
                                            setFormPago({ ...formPago, fecha_factura: e.target.value })
                                        }
                                        className="w-full rounded-lg border-gray-300 text-xs py-2"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-gray-700 uppercase mb-1">
                                    Estatus de Cobro
                                </label>
                                <select
                                    value={formPago.estatus}
                                    onChange={(e) =>
                                        setFormPago({ ...formPago, estatus: e.target.value })
                                    }
                                    className="w-full rounded-lg border-gray-300 text-xs py-2"
                                >
                                    <option value="pendiente">Pendiente</option>
                                    <option value="vencida">Vencida</option>
                                    <option value="pagada">Pagada</option>
                                </select>
                            </div>

                            {formPago.estatus === 'pagada' && (
                                <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 space-y-3">
                                    <div>
                                        <label className="flex items-center gap-1.5 font-bold text-[#0277bd] uppercase mb-1">
                                            <Landmark className="w-4 h-4" />
                                            Cuenta Bancaria de Ingreso *
                                        </label>
                                        <select
                                            value={formPago.banco_id}
                                            onChange={(e) =>
                                                setFormPago({ ...formPago, banco_id: e.target.value })
                                            }
                                            className="w-full rounded-lg border-gray-300 text-xs py-2"
                                        >
                                            <option value="">-- Selecciona Banco --</option>
                                            {bancos.map((b) => (
                                                <option key={b.id} value={b.id}>
                                                    {b.nombre}{' '}
                                                    {b.numero_cuenta ? `(${b.numero_cuenta})` : ''}
                                                </option>
                                            ))}
                                        </select>
                                        {errors?.banco_id && (
                                            <p className="text-red-600 mt-1">{errors.banco_id}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block font-bold text-[#0277bd] uppercase mb-1">
                                            Fecha de Pago
                                        </label>
                                        <input
                                            type="date"
                                            value={formPago.fecha_pago}
                                            onChange={(e) =>
                                                setFormPago({ ...formPago, fecha_pago: e.target.value })
                                            }
                                            className="w-full rounded-lg border-gray-300 text-xs py-2"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end gap-2 pt-3 border-t">
                                <button
                                    type="button"
                                    onClick={() => setModalCuenta(null)}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-bold"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={procesando}
                                    className="px-5 py-2 bg-[#f59e0b] text-white rounded-lg font-bold hover:bg-[#d97706] disabled:opacity-50"
                                >
                                    {procesando ? 'Guardando...' : 'Cambiar Estatus'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}