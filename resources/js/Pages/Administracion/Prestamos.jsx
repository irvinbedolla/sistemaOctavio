import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import {
    HandCoins,
    Plus,
    Pencil,
    Trash2,
    X,
    DollarSign,
    History,
    CheckCircle2,
    Clock,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const moneda = (valor) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(valor || 0));

export default function Prestamos({
    prestamos = [],
    empleados = [],
    bancos = [],
    resumen = {},
    filtroEstatus = 'activo',
}) {
    const { auth } = usePage().props;
    const sucursalActual = (auth.sucursales || []).find(
        (s) => Number(s.id) === Number(auth.sucursal_activa_id)
    );

    // Modales
    const [modalPrestamoOpen, setModalPrestamoOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [prestamoAbono, setPrestamoAbono] = useState(null);
    const [prestamoHistorial, setPrestamoHistorial] = useState(null);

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
        prestamos,
        ['fecha', 'empleado_nombre', 'concepto', 'cuenta_banco', 'cuenta_abono'],
        15
    );

    // Formulario Préstamo
    const formPrestamo = useForm({
        fecha: new Date().toISOString().slice(0, 10),
        empleado_id: '',
        concepto: '',
        importe_prestamo: '',
        banco_id: '',
    });

    // Formulario Abono
    const formAbono = useForm({
        fecha: new Date().toISOString().slice(0, 10),
        monto: '',
        banco_id: '',
        metodo_pago: 'Descuento Nómina',
        notas: '',
    });

    const cambiarFiltroEstatus = (nuevoEstatus) => {
        router.get(
            route('administracion.prestamos.index'),
            { estatus: nuevoEstatus },
            { preserveState: true, preserveScroll: true }
        );
    };

    const abrirNuevoPrestamo = () => {
        setEditandoId(null);
        formPrestamo.reset();
        formPrestamo.setData({
            fecha: new Date().toISOString().slice(0, 10),
            empleado_id: '',
            concepto: '',
            importe_prestamo: '',
            banco_id: '',
        });
        setModalPrestamoOpen(true);
    };

    const abrirEditarPrestamo = (p) => {
        setEditandoId(p.id);
        formPrestamo.setData({
            fecha: p.fecha,
            empleado_id: p.empleado_id,
            concepto: p.concepto,
            importe_prestamo: p.importe_prestamo,
            banco_id: p.banco_id || '',
        });
        setModalPrestamoOpen(true);
    };

    const submitPrestamo = (e) => {
        e.preventDefault();
        if (editandoId) {
            formPrestamo.put(route('administracion.prestamos.update', editandoId), {
                preserveScroll: true,
                onSuccess: () => setModalPrestamoOpen(false),
            });
        } else {
            formPrestamo.post(route('administracion.prestamos.store'), {
                preserveScroll: true,
                onSuccess: () => setModalPrestamoOpen(false),
            });
        }
    };

    const eliminarPrestamo = (p) => {
        if (confirm(`¿Eliminar el préstamo de "${p.empleado_nombre}" por ${moneda(p.importe_prestamo)}?`)) {
            router.delete(route('administracion.prestamos.destroy', p.id), {
                preserveScroll: true,
            });
        }
    };

    const abrirModalAbono = (p) => {
        setPrestamoAbono(p);
        formAbono.reset();
        formAbono.setData({
            fecha: new Date().toISOString().slice(0, 10),
            monto: '',
            banco_id: '',
            metodo_pago: 'Descuento Nómina',
            notas: '',
        });
    };

    const submitAbono = (e) => {
        e.preventDefault();
        if (!prestamoAbono) return;

        formAbono.post(route('administracion.prestamos.abonos.store', prestamoAbono.id), {
            preserveScroll: true,
            onSuccess: () => setPrestamoAbono(null),
        });
    };

    const eliminarAbono = (abonoId) => {
        if (confirm('¿Eliminar este abono? El saldo pendiente del préstamo se recalculará automáticamente.')) {
            router.delete(route('administracion.prestamos.abonos.destroy', abonoId), {
                preserveScroll: true,
                onSuccess: () => setPrestamoHistorial(null),
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <HandCoins className="w-6 h-6 text-[#0277bd]" />
                            Control de Préstamos {sucursalActual ? `— ${sucursalActual.nombre}` : ''}
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Gestión de préstamos a empleados, abonos parciales y liquidaciones por sucursal.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={abrirNuevoPrestamo}
                        className="inline-flex items-center gap-1.5 bg-[#0277bd] hover:bg-[#01579b] text-white px-4 py-2 rounded-lg text-xs font-bold shadow-xs transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Agregar Préstamo
                    </button>
                </div>
            }
        >
            <Head title="Préstamos" />

            {/* TARJETAS KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-500 uppercase">Préstamos Activos</p>
                    <p className="text-xl font-extrabold text-amber-600 mt-1">
                        {resumen.activos_count || 0}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-500 uppercase">Préstamos Pagados</p>
                    <p className="text-xl font-extrabold text-emerald-600 mt-1">
                        {resumen.pagados_count || 0}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-500 uppercase">Total Abonado</p>
                    <p className="text-xl font-extrabold text-gray-900 mt-1">
                        {moneda(resumen.total_recuperado)}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-xs font-bold text-gray-500 uppercase">Saldo Activo por Cobrar</p>
                    <p className="text-xl font-extrabold text-[#0277bd] mt-1">
                        {moneda(resumen.saldo_por_cobrar)}
                    </p>
                </div>
            </div>

            {/* PESTAÑAS ACTIVO / PAGADO / TODOS + TABLA */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-xs">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-3 border-b border-gray-100">
                    {/* Tabs Activos / Pagados */}
                    <div className="inline-flex rounded-lg bg-gray-100 p-1">
                        <button
                            type="button"
                            onClick={() => cambiarFiltroEstatus('activo')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors ${
                                filtroEstatus === 'activo'
                                    ? 'bg-[#0277bd] text-white shadow-xs'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            <Clock className="w-3.5 h-3.5" />
                            Activos ({resumen.activos_count || 0})
                        </button>

                        <button
                            type="button"
                            onClick={() => cambiarFiltroEstatus('pagado')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors ${
                                filtroEstatus === 'pagado'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Pagados ({resumen.pagados_count || 0})
                        </button>

                        <button
                            type="button"
                            onClick={() => cambiarFiltroEstatus('todos')}
                            className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors ${
                                filtroEstatus === 'todos'
                                    ? 'bg-gray-800 text-white shadow-xs'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Todos
                        </button>
                    </div>

                    <TableToolbar
                        busqueda={busqueda}
                        setBusqueda={setBusqueda}
                        porPagina={porPagina}
                        setPorPagina={setPorPagina}
                        placeholder="Buscar empleado, concepto o banco..."
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-xs">
                        <thead className="bg-[#0277bd] text-white">
                            <tr>
                                <th className="px-3 py-3 text-left font-bold uppercase">Fecha</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Empleado</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Concepto</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Importe Préstamo</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Cuenta de Banco</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Abonos</th>
                                <th className="px-3 py-3 text-left font-bold uppercase">Cuenta Abono</th>
                                <th className="px-3 py-3 text-right font-bold uppercase">Saldo</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Estatus</th>
                                <th className="px-3 py-3 text-center font-bold uppercase">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {paginados.length > 0 ? (
                                paginados.map((p) => (
                                    <tr key={p.id} className="hover:bg-sky-50/40 transition-colors">
                                        <td className="px-3 py-3 whitespace-nowrap font-mono text-gray-700">
                                            {p.fecha}
                                        </td>
                                        <td className="px-3 py-3 font-bold text-gray-900">
                                            {p.empleado_nombre}
                                        </td>
                                        <td className="px-3 py-3 text-gray-700">{p.concepto}</td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap font-bold text-gray-900">
                                            {moneda(p.importe_prestamo)}
                                        </td>
                                        <td className="px-3 py-3 text-gray-600">{p.cuenta_banco}</td>
                                        <td className="px-3 py-3 text-right whitespace-nowrap font-semibold text-emerald-600">
                                            {moneda(p.total_abonado)}
                                        </td>
                                        <td className="px-3 py-3 text-gray-600">{p.cuenta_abono}</td>
                                        <td
                                            className={`px-3 py-3 text-right whitespace-nowrap font-extrabold ${
                                                p.saldo_pendiente > 0 ? 'text-red-600' : 'text-emerald-600'
                                            }`}
                                        >
                                            {moneda(p.saldo_pendiente)}
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                                    p.estatus === 'pagado'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-amber-100 text-amber-800'
                                                }`}
                                            >
                                                {p.estatus}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 text-center whitespace-nowrap">
                                            <div className="inline-flex items-center gap-1">
                                                {p.estatus === 'activo' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => abrirModalAbono(p)}
                                                        title="Registrar abono"
                                                        className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold"
                                                    >
                                                        <DollarSign className="w-3 h-3" />
                                                        Abonar
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => setPrestamoHistorial(p)}
                                                    title="Ver historial de abonos"
                                                    className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg"
                                                >
                                                    <History className="w-3.5 h-3.5" />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => abrirEditarPrestamo(p)}
                                                    title="Editar préstamo"
                                                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => eliminarPrestamo(p)}
                                                    title="Eliminar préstamo"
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
                                        No hay préstamos en esta categoría para la sucursal actual.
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

            {/* MODAL 1: AGREGAR / EDITAR PRÉSTAMO */}
            {modalPrestamoOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <HandCoins className="w-5 h-5 text-[#0277bd]" />
                                {editandoId ? 'Editar Préstamo' : 'Agregar Préstamo'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalPrestamoOpen(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={submitPrestamo} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Fecha *</label>
                                <input
                                    type="date"
                                    value={formPrestamo.data.fecha}
                                    onChange={(e) => formPrestamo.setData('fecha', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Empleado *</label>
                                <select
                                    value={formPrestamo.data.empleado_id}
                                    onChange={(e) => formPrestamo.setData('empleado_id', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    required
                                >
                                    <option value="">Seleccione empleado</option>
                                    {empleados.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Concepto *</label>
                                <input
                                    type="text"
                                    placeholder="Concepto de préstamo"
                                    value={formPrestamo.data.concepto}
                                    onChange={(e) => formPrestamo.setData('concepto', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">
                                        Importe Préstamo *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="1"
                                        placeholder="0.00"
                                        value={formPrestamo.data.importe_prestamo}
                                        onChange={(e) => formPrestamo.setData('importe_prestamo', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">
                                        Cuenta de Banco
                                    </label>
                                    <select
                                        value={formPrestamo.data.banco_id}
                                        onChange={(e) => formPrestamo.setData('banco_id', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    >
                                        <option value="">Efectivo / Caja</option>
                                        {bancos.map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setModalPrestamoOpen(false)}
                                    className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={formPrestamo.processing}
                                    className="px-4 py-2 text-sm font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50"
                                >
                                    {editandoId ? 'Actualizar Préstamo' : 'Guardar Préstamo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: ABONAR AL PRÉSTAMO */}
            {prestamoAbono && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                    <DollarSign className="w-5 h-5 text-emerald-600" />
                                    Registrar Abono
                                </h3>
                                <p className="text-xs text-gray-500">
                                    {prestamoAbono.empleado_nombre} • Saldo pendiente:{' '}
                                    <strong className="text-red-600">
                                        {moneda(prestamoAbono.saldo_pendiente)}
                                    </strong>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPrestamoAbono(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={submitAbono} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Fecha *</label>
                                    <input
                                        type="date"
                                        value={formAbono.data.fecha}
                                        onChange={(e) => formAbono.setData('fecha', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                        required
                                    />
                                </div>

                                <div>
                                    <div className="flex items-center justify-between">
                                        <label className="block text-xs font-bold text-gray-700 uppercase">
                                            Monto Abono *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => formAbono.setData('monto', prestamoAbono.saldo_pendiente)}
                                            className="text-[10px] font-bold text-emerald-600 hover:underline"
                                        >
                                            Liquidar todo
                                        </button>
                                    </div>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        max={prestamoAbono.saldo_pendiente}
                                        placeholder="0.00"
                                        value={formAbono.data.monto}
                                        onChange={(e) => formAbono.setData('monto', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                        required
                                    />
                                    {formAbono.errors.monto && (
                                        <p className="text-red-500 text-xs mt-1">{formAbono.errors.monto}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Cuenta Destino del Abono
                                </label>
                                <select
                                    value={formAbono.data.banco_id}
                                    onChange={(e) => formAbono.setData('banco_id', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                >
                                    <option value="">Descuento de Nómina / Efectivo</option>
                                    {bancos.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Notas</label>
                                <input
                                    type="text"
                                    placeholder="Ej: Abono quincena 1 / Transferencia"
                                    value={formAbono.data.notas}
                                    onChange={(e) => formAbono.setData('notas', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setPrestamoAbono(null)}
                                    className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={formAbono.processing}
                                    className="px-4 py-2 text-sm font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                                >
                                    Guardar Abono
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 3: HISTORIAL DE ABONOS DEL PRÉSTAMO */}
            {prestamoHistorial && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Historial de Abonos — {prestamoHistorial.empleado_nombre}
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Concepto: {prestamoHistorial.concepto} • Total préstamo:{' '}
                                    <strong>{moneda(prestamoHistorial.importe_prestamo)}</strong> • Saldo:{' '}
                                    <strong className="text-red-600">
                                        {moneda(prestamoHistorial.saldo_pendiente)}
                                    </strong>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPrestamoHistorial(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="overflow-x-auto max-h-80">
                            <table className="min-w-full divide-y divide-gray-200 text-xs">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-3 py-2 text-left font-bold text-gray-500 uppercase">Fecha</th>
                                        <th className="px-3 py-2 text-left font-bold text-gray-500 uppercase">Cuenta / Método</th>
                                        <th className="px-3 py-2 text-left font-bold text-gray-500 uppercase">Notas</th>
                                        <th className="px-3 py-2 text-right font-bold text-gray-500 uppercase">Monto</th>
                                        <th className="px-3 py-2 text-center font-bold text-gray-500 uppercase">Eliminar</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {prestamoHistorial.abonos.length > 0 ? (
                                        prestamoHistorial.abonos.map((ab) => (
                                            <tr key={ab.id}>
                                                <td className="px-3 py-2 font-mono">{ab.fecha}</td>
                                                <td className="px-3 py-2">{ab.cuenta}</td>
                                                <td className="px-3 py-2 text-gray-500">{ab.notas || '-'}</td>
                                                <td className="px-3 py-2 text-right font-bold text-emerald-600">
                                                    {moneda(ab.monto)}
                                                </td>
                                                <td className="px-3 py-2 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => eliminarAbono(ab.id)}
                                                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-4 py-6 text-center text-gray-400">
                                                Aún no se han registrado abonos para este préstamo.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex justify-end pt-4 mt-3 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={() => setPrestamoHistorial(null)}
                                className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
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