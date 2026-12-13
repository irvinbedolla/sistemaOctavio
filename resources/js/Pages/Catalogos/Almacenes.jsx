import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import {
    Warehouse,
    Plus,
    Pencil,
    Trash2,
    X,
    FileText,
    ExternalLink,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const TIPOS_ALMACEN_SUGERIDOS = [
    'Almacén General',
    'Bodega Principal',
    'Almacén de Renta / Operaciones',
    'Almacén de Mantenimiento / Taller',
    'Unidad Móvil / Camioneta',
    'Almacén Temporal / Evento',
];

const INITIAL_FORM = {
    clave: '',
    nombre: '',
    tipo_almacen: '',
    ubicacion: '',
    direccion: '',
    pdf: null,
};

export default function Almacenes({ almacenes = [] }) {
    const [vistaFormulario, setVistaFormulario] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [almacenActual, setAlmacenActual] = useState(null);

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
        almacenes,
        ['clave', 'nombre', 'tipo_almacen', 'ubicacion', 'direccion'],
        15
    );

    const { data, setData, post, delete: destroy, reset, errors, processing } = useForm(INITIAL_FORM);

    const abrirNuevo = () => {
        setEditandoId(null);
        setAlmacenActual(null);
        reset();
        setVistaFormulario(true);
    };

    const abrirEditar = (alm) => {
        setEditandoId(alm.id);
        setAlmacenActual(alm);
        setData({
            clave: alm.clave || '',
            nombre: alm.nombre || '',
            tipo_almacen: alm.tipo_almacen || '',
            ubicacion: alm.ubicacion || '',
            direccion: alm.direccion || '',
            pdf: null,
        });
        setVistaFormulario(true);
    };

    const cerrarFormulario = () => {
        setVistaFormulario(false);
        setEditandoId(null);
        setAlmacenActual(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            router.post(
                route('catalogos.almacenes.update', editandoId),
                { _method: 'put', ...data },
                {
                    forceFormData: true,
                    onSuccess: () => cerrarFormulario(),
                }
            );
        } else {
            post(route('catalogos.almacenes.store'), {
                forceFormData: true,
                onSuccess: () => cerrarFormulario(),
            });
        }
    };

    const inputClass =
        'mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]';
    const labelClass = 'block text-xs font-bold text-slate-700 uppercase';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <Warehouse className="w-6 h-6 text-[#0277bd]" />
                        Catálogo de Almacenes
                    </h2>

                    {!vistaFormulario ? (
                        <button
                            onClick={abrirNuevo}
                            className="inline-flex items-center gap-2 bg-[#f59e0b] text-white px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-[#d97706] shadow-xs transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Agregar Almacén
                        </button>
                    ) : (
                        <button
                            onClick={cerrarFormulario}
                            className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors"
                        >
                            <X className="w-4 h-4" />
                            Regresar al Listado
                        </button>
                    )}
                </div>
            }
        >
            <Head title="Almacenes" />

            {vistaFormulario ? (
                <div className="max-w-3xl mx-auto bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                    <div className="bg-[#0277bd] text-white px-5 py-3 font-bold text-xs tracking-wider uppercase flex items-center gap-2">
                        <Warehouse className="w-4 h-4" />
                        {editandoId ? 'Editar Almacén' : 'Registrar Almacén'}
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 bg-sky-50/40 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className={labelClass}>Clave *</label>
                                <input
                                    type="text"
                                    placeholder="Ej: ALM-01"
                                    value={data.clave}
                                    onChange={(e) => setData('clave', e.target.value.toUpperCase())}
                                    className={`${inputClass} font-mono uppercase`}
                                />
                                {errors.clave && <p className="text-red-500 text-xs mt-1">{errors.clave}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label className={labelClass}>Nombre *</label>
                                <input
                                    type="text"
                                    placeholder="Nombre del Almacén"
                                    value={data.nombre}
                                    onChange={(e) => setData('nombre', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.nombre && <p className="text-red-500 text-xs mt-1">{errors.nombre}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>Tipo de Almacén</label>
                                <input
                                    list="tipos-almacen"
                                    placeholder="Selecciona o escribe el tipo"
                                    value={data.tipo_almacen}
                                    onChange={(e) => setData('tipo_almacen', e.target.value)}
                                    className={inputClass}
                                />
                                <datalist id="tipos-almacen">
                                    {TIPOS_ALMACEN_SUGERIDOS.map((t) => (
                                        <option key={t} value={t} />
                                    ))}
                                </datalist>
                            </div>

                            <div>
                                <label className={labelClass}>Ubicación</label>
                                <input
                                    type="text"
                                    placeholder="Ej: Planta Baja, Nave B, Sucursal Norte"
                                    value={data.ubicacion}
                                    onChange={(e) => setData('ubicacion', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>Dirección</label>
                            <input
                                type="text"
                                placeholder="Dirección completa del almacén"
                                value={data.direccion}
                                onChange={(e) => setData('direccion', e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Archivo PDF (Plano / Ficha / Croquis)</label>
                            <div className="mt-1 flex items-center gap-3">
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    onChange={(e) => setData('pdf', e.target.files[0])}
                                    className="block w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-100 file:text-[#0277bd] hover:file:bg-sky-200"
                                />
                                {almacenActual?.pdf_path && (
                                    <a
                                        href={`/storage/${almacenActual.pdf_path}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0277bd] hover:underline whitespace-nowrap"
                                    >
                                        <FileText className="w-4 h-4" /> Ver PDF actual
                                    </a>
                                )}
                            </div>
                            {errors.pdf && <p className="text-red-500 text-xs mt-1">{errors.pdf}</p>}
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-sky-200">
                            <button
                                type="button"
                                onClick={cerrarFormulario}
                                className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                            >
                                Regresar / Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-2 text-sm font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50 shadow-xs"
                            >
                                {editandoId ? 'Actualizar Almacén' : 'Guardar Almacén'}
                            </button>
                        </div>
                    </form>
                </div>
            ) : (
                /* ================= TABLA PRINCIPAL DE ALMACENES ================= */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Almacenes Registrados ({filtrados.length})
                        </h3>

                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar clave, nombre, tipo o ubicación..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-[#0277bd] text-white">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Clave</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Nombre</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Tipo de Almacén</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Ubicación / Dirección</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold uppercase">PDF</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginados.length > 0 ? (
                                    paginados.map((alm) => (
                                        <tr key={alm.id} className="hover:bg-sky-50/50">
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <span className="text-xs font-mono font-bold text-[#0277bd] bg-sky-50 px-2.5 py-1 rounded border border-sky-200">
                                                    {alm.clave}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-sm font-bold text-gray-900">
                                                {alm.nombre}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {alm.tipo_almacen ? (
                                                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-sky-100 text-[#0277bd]">
                                                        {alm.tipo_almacen}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-gray-400">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                <div className="font-semibold text-gray-800">
                                                    {alm.ubicacion || '-'}
                                                </div>
                                                <div className="text-gray-400">{alm.direccion || ''}</div>
                                            </td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap">
                                                {alm.pdf_path ? (
                                                    <a
                                                        href={`/storage/${alm.pdf_path}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0277bd] hover:underline bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200"
                                                    >
                                                        <FileText className="w-3.5 h-3.5" /> Ver PDF
                                                        <ExternalLink className="w-3 h-3" />
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-gray-400">Sin archivo</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                                                <button
                                                    onClick={() => abrirEditar(alm)}
                                                    className="p-1.5 text-[#0277bd] hover:bg-sky-50 rounded-lg"
                                                    title="Editar"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm(`¿Eliminar el almacén "${alm.nombre}"?`) &&
                                                        destroy(route('catalogos.almacenes.destroy', alm.id))
                                                    }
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
                                        <td colSpan="6" className="px-4 py-8 text-center text-sm text-gray-400">
                                            No hay almacenes registrados aún.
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
            )}
        </AuthenticatedLayout>
    );
}