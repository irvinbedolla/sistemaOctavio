import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { BarChart3, ArrowUpRight, ArrowDownRight, Filter } from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const formatDinero = (valor) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(
        Number(valor || 0)
    );

export default function IngresosEgresosIndex({
    movimientos = [],
    filtros = {},
    totales = {},
}) {
    const [desde, setDesde] = useState(filtros.desde || '');
    const [hasta, setHasta] = useState(filtros.hasta || '');
    const [tipoFiltro, setTipoFiltro] = useState('todos');

    const filtradosPorTipo = movimientos.filter((m) =>
        tipoFiltro === 'todos' ? true : m.tipo === tipoFiltro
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
        filtradosPorTipo,
        ['fecha', 'tipo', 'origen', 'referencia', 'tercero', 'concepto', 'banco'],
        15
    );

    const aplicarFechas = (e) => {
        e.preventDefault();
        router.get(
            route('administracion.ingresos-egresos.index'),
            { desde, hasta },
            { preserveState: true, preserveScroll: true }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <BarChart3 className="w-6 h-6 text-[#0277bd]" />
                        Ingresos vs Egresos
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Flujo de efectivo consolidado (Ventas, Rentas, Cuentas por Pagar y Caja Chica)
                    </p>
                </div>
            }
        >
            <Head title="Ingresos vs Egresos" />

            {/* FILTRO POR RANGO DE FECHAS */}
            <form
                onSubmit={aplicarFechas}
                className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs mb-6 flex flex-wrap items-end gap-4 text-xs"
            >
                <div>
                    <label className="block font-bold text-gray-700 uppercase mb-1">Desde</label>
                    <input
                        type="date"
                        value={desde}
                        onChange={(e) => setDesde(e.target.value)}
                        className="rounded-lg border-gray-300 text-xs py-2"
                    />
                </div>
                <div>
                    <label className="block font-bold text-gray-700 uppercase mb-1">Hasta</label>
                    <input
                        type="date"
                        value={hasta}
                        onChange={(e) => setHasta(e.target.value)}
                        className="rounded-lg border-gray-300 text-xs py-2"
                    />
                </div>
                <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0277bd] text-white rounded-lg font-bold hover:bg-[#01579b] uppercase"
                >
                    <Filter className="w-4 h-4" />
                    Filtrar Periodo
                </button>
            </form>

            {/* TARJETAS COMPARATIVAS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-400 uppercase">Total Ingresos Cobrados</p>
                        <ArrowUpRight className="w-5 h-5 text-emerald-600" />
                    </div>
                    <p className="text-2xl font-extrabold text-emerald-600 mt-2">
                        {formatDinero(totales.ingresos)}
                    </p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-red-100 shadow-xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-400 uppercase">Total Egresos Pagados</p>
                        <ArrowDownRight className="w-5 h-5 text-red-600" />
                    </div>
                    <p className="text-2xl font-extrabold text-red-600 mt-2">
                        {formatDinero(totales.egresos)}
                    </p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-sky-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">Balance / Flujo Neto</p>
                    <p
                        className={`text-2xl font-extrabold mt-2 ${
                            Number(totales.utilidad) >= 0 ? 'text-[#0277bd]' : 'text-red-600'
                        }`}
                    >
                        {formatDinero(totales.utilidad)}
                    </p>
                </div>
            </div>

            {/* TABLA DE MOVIMIENTOS */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                    <div className="flex gap-1.5">
                        {['todos', 'Ingreso', 'Egreso'].map((t) => (
                            <button
                                key={t}
                                type="button"
                                onClick={() => setTipoFiltro(t)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                                    tipoFiltro === t
                                        ? 'bg-[#0277bd] text-white'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {t === 'todos' ? 'Todos' : `${t}s`}
                            </button>
                        ))}
                    </div>

                    <TableToolbar
                        busqueda={busqueda}
                        setBusqueda={setBusqueda}
                        porPagina={porPagina}
                        setPorPagina={setPorPagina}
                        placeholder="Buscar cliente, proveedor, referencia, banco..."
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-xs">
                        <thead className="bg-[#0277bd] text-white">
                            <tr>
                                <th className="px-3 py-3 text-center font-bold uppercase">Fecha</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Tipo</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Origen</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Referencia</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Cliente / Proveedor</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Concepto</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Cuenta / Banco</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Monto</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginados.length > 0 ? (
                                paginados.map((m) => (
                                    <tr key={m.uid} className="hover:bg-sky-50/50">
                                        <td className="px-3 py-3 text-center whitespace-nowrap text-gray-600">
                                            {m.fecha}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                                    m.tipo === 'Ingreso'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-red-100 text-red-800'
                                                }`}
                                            >
                                                {m.tipo}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 font-semibold text-gray-700">{m.origen}</td>
                                        <td className="px-3 py-3 font-mono font-bold text-[#0277bd]">
                                            {m.referencia}
                                        </td>
                                        <td className="px-3 py-3 font-bold text-gray-900">{m.tercero}</td>
                                        <td className="px-3 py-3 text-gray-600">{m.concepto}</td>
                                        <td className="px-3 py-3 text-gray-700">{m.banco}</td>
                                        <td
                                            className={`px-3 py-3 text-right whitespace-nowrap font-extrabold ${
                                                m.tipo === 'Ingreso' ? 'text-emerald-600' : 'text-red-600'
                                            }`}
                                        >
                                            {m.tipo === 'Ingreso' ? '+' : '-'}
                                            {formatDinero(m.monto)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="px-4 py-8 text-center text-gray-400">
                                        No hay ingresos ni egresos registrados en el rango seleccionado.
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