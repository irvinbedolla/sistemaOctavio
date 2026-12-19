import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import {
    BarChart3,
    TrendingUp,
    TrendingDown,
    DollarSign,
    CalendarRange,
    Truck,
    Users,
    Download,
    Filter,
    Briefcase,
} from 'lucide-react';

const money = (v) =>
    `$${Number(v || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const TABS = [
    { key: 'resumen', label: 'Resumen Ejecutivo', icon: BarChart3 },
    { key: 'comercial', label: 'Ventas y Rentas', icon: CalendarRange },
    { key: 'transporte', label: 'Transporte', icon: Truck },
    { key: 'operaciones', label: 'Operaciones y RH', icon: Briefcase },
];

export default function Index({
    tabInicial = 'resumen',
    filtros = {},
    sucursales = [],
    kpis = {},
    mantenimientos = [],
    tecnicosResumen = {},
    rentasLista = [],
    ventasLista = [],
}) {
    const [tab, setTab] = useState(tabInicial);
    const [fechaInicio, setFechaInicio] = useState(filtros.fecha_inicio || '');
    const [fechaFin, setFechaFin] = useState(filtros.fecha_fin || '');
    const [sucursalId, setSucursalId] = useState(filtros.sucursal_id || '');

    const aplicarFiltros = (e) => {
        if (e) e.preventDefault();
        router.get(
            route('direccion.index'),
            {
                fecha_inicio: fechaInicio,
                fecha_fin: fechaFin,
                sucursal_id: sucursalId,
                tab,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const exportarCsvResumen = () => {
        const filas = [
            ['Concepto', 'Valor'],
            ['Fecha Inicio', fechaInicio],
            ['Fecha Fin', fechaFin],
            ['Ingresos Totales', kpis.ingresos || 0],
            ['Egresos Registrados', kpis.egresos || 0],
            ['Utilidad Estimada', kpis.utilidad || 0],
            ['Rentas (Cantidad)', kpis.cant_rentas || 0],
            ['Rentas (Monto)', kpis.total_rentas || 0],
            ['Ventas (Cantidad)', kpis.cant_ventas || 0],
            ['Ventas (Monto)', kpis.total_ventas || 0],
            ['Compras', kpis.total_compras || 0],
            ['Mantenimiento Transporte', kpis.mant_transporte_costo || 0],
            ['Costos de Destino / Casetas', kpis.destinos_costo || 0],
        ];
        const csv = filas.map((f) => f.join(',')).join('\n');
        const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reporte-direccion-${fechaInicio}-a-${fechaFin}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <BarChart3 className="w-6 h-6 text-[#0277bd]" />
                        Dirección · Reportes Ejecutivos
                    </h2>
                    <button
                        type="button"
                        onClick={exportarCsvResumen}
                        className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700 shrink-0"
                    >
                        <Download className="w-4 h-4" />
                        Exportar CSV
                    </button>
                </div>
            }
        >
            <Head title="Dirección - Reportes" />

            {/* FILTROS GLOBALES */}
            <form
                onSubmit={aplicarFiltros}
                className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
                <div>
                    <label className="block text-xs font-bold uppercase text-gray-600">Desde</label>
                    <input
                        type="date"
                        value={fechaInicio}
                        onChange={(e) => setFechaInicio(e.target.value)}
                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold uppercase text-gray-600">Hasta</label>
                    <input
                        type="date"
                        value={fechaFin}
                        onChange={(e) => setFechaFin(e.target.value)}
                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold uppercase text-gray-600">Sucursal</label>
                    <select
                        value={sucursalId}
                        onChange={(e) => setSucursalId(e.target.value)}
                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                    >
                        <option value="">Todas las sucursales</option>
                        {sucursales.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.nombre}
                            </option>
                        ))}
                    </select>
                </div>
                <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] h-[38px]"
                >
                    <Filter className="w-4 h-4" />
                    Filtrar
                </button>
            </form>

            {/* TARJETAS KPI PRINCIPALES */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between text-emerald-600 mb-1">
                        <span className="text-xs font-bold uppercase text-gray-500">Ingresos</span>
                        <TrendingUp className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-extrabold text-gray-900">{money(kpis.ingresos)}</p>
                    <p className="text-xs text-gray-500 mt-1">
                        {kpis.cant_rentas || 0} rentas · {kpis.cant_ventas || 0} ventas
                    </p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between text-red-500 mb-1">
                        <span className="text-xs font-bold uppercase text-gray-500">Egresos</span>
                        <TrendingDown className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-extrabold text-gray-900">{money(kpis.egresos)}</p>
                    <p className="text-xs text-gray-500 mt-1">
                        Compras + mant. y destinos transporte
                    </p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between text-[#0277bd] mb-1">
                        <span className="text-xs font-bold uppercase text-gray-500">Utilidad Est.</span>
                        <DollarSign className="w-5 h-5" />
                    </div>
                    <p className={`text-2xl font-extrabold ${(kpis.utilidad || 0) >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                        {money(kpis.utilidad)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Ingresos menos egresos del periodo</p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between text-amber-600 mb-1">
                        <span className="text-xs font-bold uppercase text-gray-500">Personal / Flota</span>
                        <Users className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-extrabold text-gray-900">
                        {kpis.empleados_cant || 0} <span className="text-sm font-medium text-gray-400">emp.</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        {kpis.vehiculos_activos || 0} vehículos activos
                    </p>
                </div>
            </div>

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

            {/* CONTENIDO DE PESTAÑA */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                {tab === 'resumen' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-2">
                            <h3 className="text-sm font-bold text-gray-800 uppercase">Desglose de Ingresos</h3>
                            <div className="flex justify-between text-sm"><span>Rentas ({kpis.cant_rentas || 0})</span><span className="font-bold">{money(kpis.total_rentas)}</span></div>
                            <div className="flex justify-between text-sm"><span>Ventas ({kpis.cant_ventas || 0})</span><span className="font-bold">{money(kpis.total_ventas)}</span></div>
                        </div>
                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-2">
                            <h3 className="text-sm font-bold text-gray-800 uppercase">Desglose de Egresos</h3>
                            <div className="flex justify-between text-sm"><span>Compras</span><span className="font-bold">{money(kpis.total_compras)}</span></div>
                            <div className="flex justify-between text-sm"><span>Mantenimiento Transporte ({kpis.mant_transporte_cant || 0})</span><span className="font-bold">{money(kpis.mant_transporte_costo)}</span></div>
                            <div className="flex justify-between text-sm"><span>Destinos / Casetas ({kpis.destinos_cant || 0})</span><span className="font-bold">{money(kpis.destinos_costo)}</span></div>
                        </div>
                    </div>
                )}

                {tab === 'comercial' && (
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-base font-bold text-gray-800 mb-2">Rentas recientes ({rentasLista.length})</h3>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">ID</th>
                                            <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Fecha</th>
                                            <th className="px-4 py-2 text-right text-xs font-bold text-gray-500 uppercase">Total</th>
                                            <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Estatus</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {rentasLista.map((r) => (
                                            <tr key={r.id}>
                                                <td className="px-4 py-2 font-bold text-[#0277bd]">#{r.id}</td>
                                                <td className="px-4 py-2 text-gray-600">{String(r.created_at || '').slice(0, 10)}</td>
                                                <td className="px-4 py-2 text-right font-bold">{money(r.total)}</td>
                                                <td className="px-4 py-2 text-gray-600">{r.estatus || '-'}</td>
                                            </tr>
                                        ))}
                                        {rentasLista.length === 0 && <tr><td colSpan="4" className="px-4 py-6 text-center text-gray-400">Sin rentas en el periodo.</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-base font-bold text-gray-800 mb-2">Ventas recientes ({ventasLista.length})</h3>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">ID</th>
                                            <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Fecha</th>
                                            <th className="px-4 py-2 text-right text-xs font-bold text-gray-500 uppercase">Total</th>
                                            <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Estatus</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {ventasLista.map((v) => (
                                            <tr key={v.id}>
                                                <td className="px-4 py-2 font-bold text-[#0277bd]">#{v.id}</td>
                                                <td className="px-4 py-2 text-gray-600">{String(v.created_at || '').slice(0, 10)}</td>
                                                <td className="px-4 py-2 text-right font-bold">{money(v.total)}</td>
                                                <td className="px-4 py-2 text-gray-600">{v.estatus || '-'}</td>
                                            </tr>
                                        ))}
                                        {ventasLista.length === 0 && <tr><td colSpan="4" className="px-4 py-6 text-center text-gray-400">Sin ventas en el periodo.</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {tab === 'transporte' && (
                    <div>
                        <h3 className="text-base font-bold text-gray-800 mb-3">Mantenimientos de Transporte ({mantenimientos.length})</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Unidad</th>
                                        <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Tipo / Actividad</th>
                                        <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Proveedor</th>
                                        <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Fecha</th>
                                        <th className="px-4 py-2 text-right text-xs font-bold text-gray-500 uppercase">Costo</th>
                                        <th className="px-4 py-2 text-center text-xs font-bold text-gray-500 uppercase">Estatus</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {mantenimientos.map((m) => (
                                        <tr key={m.id}>
                                            <td className="px-4 py-2 font-bold text-[#0277bd]">{m.unidad}</td>
                                            <td className="px-4 py-2">
                                                <div className="font-semibold text-gray-900">{m.tipo || 'Mantenimiento'}</div>
                                                <div className="text-xs text-gray-500">{m.actividad}</div>
                                            </td>
                                            <td className="px-4 py-2 text-gray-700">{m.proveedor || '-'}</td>
                                            <td className="px-4 py-2 text-gray-600">{String(m.fecha_inicio || '').slice(0, 10)}</td>
                                            <td className="px-4 py-2 text-right font-bold text-emerald-700">{money(m.costo)}</td>
                                            <td className="px-4 py-2 text-center text-xs font-semibold">{m.estatus}</td>
                                        </tr>
                                    ))}
                                    {mantenimientos.length === 0 && <tr><td colSpan="6" className="px-4 py-6 text-center text-gray-400">Sin mantenimientos en el periodo.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {tab === 'operaciones' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                            <p className="text-xs font-bold uppercase text-gray-500">Asignaciones Técnicos</p>
                            <p className="text-2xl font-extrabold text-gray-900 mt-1">{tecnicosResumen.total_asignaciones || 0}</p>
                            <p className="text-xs text-gray-500 mt-1">Monto: {money(tecnicosResumen.monto_total)}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                            <p className="text-xs font-bold uppercase text-gray-500">Capacitaciones</p>
                            <p className="text-2xl font-extrabold text-gray-900 mt-1">{kpis.capacitaciones_cant || 0}</p>
                            <p className="text-xs text-gray-500 mt-1">Registradas en el periodo</p>
                        </div>
                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                            <p className="text-xs font-bold uppercase text-gray-500">Personal Activo</p>
                            <p className="text-2xl font-extrabold text-gray-900 mt-1">{kpis.empleados_cant || 0}</p>
                            <p className="text-xs text-gray-500 mt-1">Empleados / usuarios</p>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}