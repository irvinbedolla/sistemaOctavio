import React, { useState, useEffect, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Store, Plus, Pencil, Trash2, X, MapPin, Phone } from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

export default function Index({ sucursales = [], empresas = [], empresaActivaId = '' }) {
    const { empresa_activa } = usePage().props;
    const [modalOpen, setModalOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);

    const empresaPorDefecto = empresa_activa?.id || empresaActivaId || (empresas[0]?.id ?? '');

    const sucursalesProcesadas = useMemo(
        () =>
            sucursales.map((s) => ({
                ...s,
                empresaNombre: s.empresa?.nombre_comercial || '-',
            })),
        [sucursales]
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
        sucursalesProcesadas,
        ['nombre', 'codigo', 'ciudad', 'direccion', 'empresaNombre'],
        15
    );

    const { data, setData, post, put, delete: destroy, reset, processing, errors } = useForm({
        empresa_id: empresaPorDefecto,
        nombre: '',
        codigo: '',
        ciudad: '',
        direccion: '',
        telefono: '',
        activo: true,
    });

    useEffect(() => {
        if (!editandoId && empresaPorDefecto) {
            setData('empresa_id', empresaPorDefecto);
        }
    }, [empresaPorDefecto]);

    const abrirNuevo = () => {
        setEditandoId(null);
        reset();
        setData({
            empresa_id: empresaPorDefecto,
            nombre: '',
            codigo: '',
            ciudad: '',
            direccion: '',
            telefono: '',
            activo: true,
        });
        setModalOpen(true);
    };

    const cerrarModal = () => {
        setModalOpen(false);
        setEditandoId(null);
        reset();
        setData({
            empresa_id: empresaPorDefecto,
            nombre: '',
            codigo: '',
            ciudad: '',
            direccion: '',
            telefono: '',
            activo: true,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editandoId) {
            put(route('catalogos.sucursales.update', editandoId), {
                onSuccess: () => cerrarModal(),
            });
        } else {
            post(route('catalogos.sucursales.store'), {
                onSuccess: () => cerrarModal(),
            });
        }
    };

    const cargarParaEditar = (sucursal) => {
        setEditandoId(sucursal.id);
        setData({
            empresa_id: sucursal.empresa_id,
            nombre: sucursal.nombre,
            codigo: sucursal.codigo || '',
            ciudad: sucursal.ciudad || '',
            direccion: sucursal.direccion || '',
            telefono: sucursal.telefono || '',
            activo: Boolean(sucursal.activo),
        });
        setModalOpen(true);
    };

    const eliminarSucursal = (sucursal) => {
        if (confirm(`¿Estás seguro de eliminar la sucursal "${sucursal.nombre}"?`)) {
            destroy(route('catalogos.sucursales.destroy', sucursal.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <Store className="w-6 h-6 text-[#0277bd]" />
                        Catálogo de Sucursales
                    </h2>
                    <button
                        type="button"
                        onClick={abrirNuevo}
                        className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Nueva Sucursal</span>
                        <span className="sm:hidden">Nueva</span>
                    </button>
                </div>
            }
        >
            <Head title="Sucursales" />

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800">
                        Sucursales Registradas ({filtrados.length})
                    </h3>

                    <TableToolbar
                        busqueda={busqueda}
                        setBusqueda={setBusqueda}
                        porPagina={porPagina}
                        setPorPagina={setPorPagina}
                        placeholder="Buscar sucursal, código o ciudad..."
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Sucursal
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Ubicación / Contacto
                                </th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Estatus
                                </th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {paginados.length > 0 ? (
                                paginados.map((suc) => (
                                    <tr key={suc.id} className="hover:bg-gray-50/80 transition-colors">
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-gray-900">
                                                    {suc.nombre}
                                                </span>
                                                {suc.codigo && (
                                                    <span className="px-2 py-0.5 text-[11px] font-mono font-bold rounded bg-sky-100 text-[#0277bd]">
                                                        {suc.codigo}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-xs text-gray-500 mt-0.5">
                                                {suc.empresaNombre}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5 text-xs text-gray-600 space-y-0.5">
                                            {suc.ciudad && (
                                                <div className="font-semibold text-gray-800 flex items-center gap-1">
                                                    <MapPin className="w-3.5 h-3.5 text-[#0277bd]" />
                                                    {suc.ciudad}
                                                </div>
                                            )}
                                            {suc.direccion && (
                                                <div className="text-gray-500">{suc.direccion}</div>
                                            )}
                                            {suc.telefono && (
                                                <div className="text-gray-500 flex items-center gap-1">
                                                    <Phone className="w-3 h-3 text-gray-400" />
                                                    {suc.telefono}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5 whitespace-nowrap text-center">
                                            <span
                                                className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                                                    suc.activo
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-gray-100 text-gray-600'
                                                }`}
                                            >
                                                {suc.activo ? 'Activa' : 'Inactiva'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    onClick={() => cargarParaEditar(suc)}
                                                    title="Editar sucursal"
                                                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>

                                                <button
                                                    onClick={() => eliminarSucursal(suc)}
                                                    title="Eliminar sucursal"
                                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-4 py-8 text-center text-sm text-gray-400">
                                        No hay sucursales registradas. Agrega tu primera sede (ej. CDMX o Cancún).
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

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <Store className="w-5 h-5 text-[#0277bd]" />
                                <h3 className="text-lg font-bold text-gray-800">
                                    {editandoId ? 'Editar Sucursal' : 'Nueva Sucursal'}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={cerrarModal}
                                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Empresa *
                                </label>
                                <select
                                    value={data.empresa_id}
                                    onChange={(e) => setData('empresa_id', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm"
                                >
                                    <option value="">Seleccione empresa</option>
                                    {empresas.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.nombre_comercial} ({emp.rfc})
                                        </option>
                                    ))}
                                </select>
                                {errors.empresa_id && (
                                    <p className="text-red-500 text-xs mt-1">{errors.empresa_id}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 uppercase">
                                        Nombre Sucursal *
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Ej: CDMX / Cancún"
                                        value={data.nombre}
                                        onChange={(e) => setData('nombre', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm"
                                    />
                                    {errors.nombre && (
                                        <p className="text-red-500 text-xs mt-1">{errors.nombre}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">
                                        Código
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="CDMX"
                                        maxLength={20}
                                        value={data.codigo}
                                        onChange={(e) => setData('codigo', e.target.value.toUpperCase())}
                                        className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm font-mono uppercase"
                                    />
                                    {errors.codigo && (
                                        <p className="text-red-500 text-xs mt-1">{errors.codigo}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Ciudad / Plaza
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ej: Ciudad de México / Benito Juárez"
                                    value={data.ciudad}
                                    onChange={(e) => setData('ciudad', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm"
                                />
                                {errors.ciudad && (
                                    <p className="text-red-500 text-xs mt-1">{errors.ciudad}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Dirección
                                </label>
                                <input
                                    type="text"
                                    placeholder="Calle, número, colonia, CP..."
                                    value={data.direccion}
                                    onChange={(e) => setData('direccion', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm"
                                />
                                {errors.direccion && (
                                    <p className="text-red-500 text-xs mt-1">{errors.direccion}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Teléfono
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ej: 55 1234 5678"
                                    value={data.telefono}
                                    onChange={(e) => setData('telefono', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm"
                                />
                                {errors.telefono && (
                                    <p className="text-red-500 text-xs mt-1">{errors.telefono}</p>
                                )}
                            </div>

                            <div className="pt-1">
                                <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.activo}
                                        onChange={(e) => setData('activo', e.target.checked)}
                                        className="rounded text-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                    Sucursal Activa
                                </label>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={cerrarModal}
                                    className="bg-gray-100 text-gray-700 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#0277bd] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors disabled:opacity-50"
                                >
                                    <Plus className="w-4 h-4" />
                                    {editandoId ? 'Actualizar Sucursal' : 'Guardar Sucursal'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}