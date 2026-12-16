import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { Receipt, FileDown, Filter } from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const formatDinero = (valor) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(
        Number(valor || 0)
    );

export default function ContabilidadIvaPagado({
    registros = [],
    filtros = {},
    totales = {},
}) {
    const [desde, setDesde] = useState(filtros.desde || '');
    const [hasta, setHasta] = useState(filtros.hasta || '');
    const [estatus, setEstatus] = useState(filtros.estatus || 'todos');
    const [origen, setOrigen] = useState(filtros.origen || 'todos');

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
        registros,
        ['folio', 'factura', 'proveedor', 'tipo', 'estatus'],
        15
    );

    const aplicarFiltros = (e) => {
        e.preventDefault();
        router.get(
            route('contabilidad.iva-pagado.index'),
            { desde, hasta, estatus, origen },
            { preserveState: true, preserveScroll: true }
        );
    };

    const urlPdf = route('contabilidad.iva-pagado.pdf', {
        desde,
        hasta,
        estatus,
        origen,
    });

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <Receipt className="w-6 h-6 text-[#0277bd]" />
                            Contabilidad — I.V.A. Pagado
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Desglose de I.V.A. acreditable en compras nacionales e internacionales
                        </p>
                    </div>
                    <a
                        href={urlPdf}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 uppercase"
                    >
                        <FileDown className="w-4 h-4" />
                        Exportar PDF
                    </a>
                </div>
            }
        >
            <Head title="Contabilidad - IVA Pagado" />

            {/* FILTROS */}
            <form
                onSubmit={aplicarFiltros}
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
                <div>
                    <label className="block font-bold text-gray-700 uppercase mb-1">Tipo Compra</label>
                    <select
                        value={origen}
                        onChange={(e) => setOrigen(e.target.value)}
                        className="rounded-lg border-gray-300 text-xs py-2"
                    >
                        <option value="todos">Todas</option>
                        <option value="nacional">Solo Nacional</option>
                        <option value="internacional">Solo Internacional</option>
                    </select>
                </div>
                <div>
                    <label className="block font-bold text-gray-700 uppercase mb-1">Status</label>
                    <select
                        value={estatus}
                        onChange={(e) => setEstatus(e.target.value)}
                        className="rounded-lg border-gray-300 text-xs py-2"
                    >
                        <option value="todos">Todos</option>
                        <option value="pagada">Pagadas</option>
                        <option value="pendiente">Pendientes</option>
                        <option value="vencida">Vencidas</option>
                    </select>
                </div>
                <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0277bd] text-white rounded-lg font-bold hover:bg-[#01579b] uppercase"
                >
                    <Filter className="w-4 h-4" />
                    Filtrar
                </button>
            </form>

            {/* TARJETAS KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">Subtotal Pagado</p>
                    <p className="text-xl font-extrabold text-gray-900 mt-1">
                        {formatDinero(totales.subtotal_pagado)}
                    </p>
                </div>
                <div className="bg-sky-50 p-4 rounded-xl border border-sky-200 shadow-xs">
                    <p className="text-xs font-bold text-[#01579b] uppercase">I.V.A. Pagado (Acreditable)</p>
                    <p className="text-xl font-extrabold text-[#0277bd] mt-1">
                        {formatDinero(totales.iva_pagado)}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">Importe Total Pagado</p>
                    <p className="text-xl font-extrabold text-emerald-600 mt-1">
                        {formatDinero(totales.importe_pagado)}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-400 uppercase">IVA Pendiente por Pagar</p>
                    <p className="text-xl font-extrabold text-amber-600 mt-1">
                        {formatDinero(totales.iva_pendiente)}
                    </p>
                </div>
            </div>

            {/* TABLA */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div className="mb-4 pb-3 border-b border-gray-100">
                    <TableToolbar
                        busqueda={busqueda}
                        setBusqueda={setBusqueda}
                        porPagina={porPagina}
                        setPorPagina={setPorPagina}
                        placeholder="Buscar orden, factura, proveedor..."
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-xs">
                        <thead className="bg-[#0277bd] text-white">
                            <tr>
                                <th className="px-3 py-3 text-left font-bold uppercase">Orden de Compra</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Factura</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Fecha Vencimiento</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Proveedor</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Fecha Pago</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Subtotal</th>
                                <th className="px-3 py-3 text-right font-bold uppercase bg-[#01579b]">I.V.A.</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Importe</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Status</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Saldo</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginados.length > 0 ? (
                                paginados.map((r) => (
                                    <tr key={r.uid} className="hover:bg-sky-50/50">
                                        <td className="px-3 py-3 whitespace-nowrap font-bold text-gray-900">
                                            <span className="text-[#0277bd]">{r.tipo}:</span> {r.folio}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap font-mono">
                                            {r.factura || '-'}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap text-gray-600">
                                            {r.fecha_vencimiento || '-'}
                                        </td>
                                        <td className="px-3 py-3 font-bold text-gray-900">{r.proveedor}</td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap text-gray-600">
                                            <div>{r.fecha_pago || '-'}</div>
                                            {r.banco && (
                                                <div className="text-[10px] text-emerald-700 font-semibold">
                                                    {r.banco}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap">
                                            {formatDinero(r.subtotal)}
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap font-extrabold bg-sky-50 text-[#01579b]">
                                            {formatDinero(r.iva)}
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                                            {formatDinero(r.importe)}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                                    r.estatus === 'pagada'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : r.estatus === 'vencida'
                                                        ? 'bg-red-100 text-red-700'
                                                        : 'bg-amber-100 text-amber-800'
                                                }`}
                                            >
                                                {r.estatus}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap font-extrabold text-red-600">
                                            {r.saldo > 0 ? formatDinero(r.saldo) : '-'}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="10" className="px-4 py-8 text-center text-gray-400">
                                        No hay registros en el periodo seleccionado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot className="bg-gray-50 border-t-2 border-gray-200 font-extrabold">
                            <tr>
                                <td colSpan="5" className="px-3 py-3 text-right uppercase text-gray-700">
                                    Total Pagado (Acreditable):
                                </td>
                                <td className="px-3 py-3 text-right text-gray-900 whitespace-nowrap">
                                    {formatDinero(totales.subtotal_pagado)}
                                </td>
                                <td className="px-3 py-3 text-right bg-[#0277bd] text-white whitespace-nowrap">
                                    {formatDinero(totales.iva_pagado)}
                                </td>
                                <td className="px-3 py-3 text-right text-gray-900 whitespace-nowrap">
                                    {formatDinero(totales.importe_pagado)}
                                </td>
                                <td></td>
                                <td className="px-3 py-3 text-right text-red-600 whitespace-nowrap">
                                    {formatDinero(totales.saldo_pendiente)}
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
        </AuthenticatedLayout>
    );
}