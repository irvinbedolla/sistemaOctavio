import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Building2, Plus, Pencil, Trash2, X, Globe, Mail, Phone } from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const INITIAL_FORM = {
    razon_social: '',
    contacto: '',
    telefono: '',
    celular: '',
    correo: '',
    web_site: '',
};

export default function TabAgencia({ agencias = [] }) {
    const [vistaFormulario, setVistaFormulario] = useState(false);
    const [editandoId, setEditandoId] = useState(null);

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
    } = useClientPagination(agencias, ['razon_social', 'contacto', 'telefono', 'celular', 'correo'], 15);

    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm(INITIAL_FORM);

    const abrirNuevo = () => {
        setEditandoId(null);
        reset();
        setVistaFormulario(true);
    };

    const abrirEditar = (ag) => {
        setEditandoId(ag.id);
        setData({
            razon_social: ag.razon_social || '',
            contacto: ag.contacto || '',
            telefono: ag.telefono || '',
            celular: ag.celular || '',
            correo: ag.correo || '',
            web_site: ag.web_site || '',
        });
        setVistaFormulario(true);
    };

    const cerrarFormulario = () => {
        setVistaFormulario(false);
        setEditandoId(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            put(route('rh.agencias.update', editandoId), {
                onSuccess: () => cerrarFormulario(),
            });
        } else {
            post(route('rh.agencias.store'), {
                onSuccess: () => cerrarFormulario(),
            });
        }
    };

    const inputClass =
        'mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]';
    const labelClass = 'block text-xs font-bold text-slate-700 uppercase';
    const sectionHeaderClass =
        'bg-[#0277bd] text-white px-4 py-2.5 rounded-t-xl font-bold text-xs tracking-wider uppercase flex items-center gap-2';

    return (
        <div className="space-y-6">
            {/* BARRA SUPERIOR */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-sky-200 shadow-sm">
                <div>
                    <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-[#0277bd]" />
                        Agencias de Reclutamiento y Freelance
                    </h3>
                    <p className="text-xs text-gray-500">
                        Administra tus agencias aliadas para vincularlas en los perfiles de vacantes.
                    </p>
                </div>

                {!vistaFormulario ? (
                    <button
                        type="button"
                        onClick={abrirNuevo}
                        className="inline-flex items-center gap-2 bg-[#f59e0b] text-white px-4 py-2 rounded-lg text-xs font-bold uppercase hover:bg-[#d97706] shadow-xs transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Registrar Agencia
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={cerrarFormulario}
                        className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-xs font-bold uppercase hover:bg-[#01579b] transition-colors"
                    >
                        <X className="w-4 h-4" />
                        Regresar al Listado
                    </button>
                )}
            </div>

            {vistaFormulario ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <Building2 className="w-4 h-4" />
                            {editandoId ? 'Editar Agencia' : 'Registrar Agencia'}
                        </div>

                        <div className="p-6 bg-sky-50/40 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className={labelClass}>Razón Social / Nombre de la Agencia *</label>
                                <input
                                    type="text"
                                    placeholder="Nombre de la Agencia"
                                    value={data.razon_social}
                                    onChange={(e) => setData('razon_social', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.razon_social && (
                                    <p className="text-red-500 text-xs mt-1">{errors.razon_social}</p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>Contacto</label>
                                <input
                                    type="text"
                                    placeholder="Nombre del contacto"
                                    value={data.contacto}
                                    onChange={(e) => setData('contacto', e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Correo</label>
                                <input
                                    type="email"
                                    placeholder="correo@agencia.com"
                                    value={data.correo}
                                    onChange={(e) => setData('correo', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.correo && (
                                    <p className="text-red-500 text-xs mt-1">{errors.correo}</p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>Teléfono</label>
                                <input
                                    type="text"
                                    placeholder="Teléfono fijo"
                                    value={data.telefono}
                                    onChange={(e) => setData('telefono', e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Celular</label>
                                <input
                                    type="text"
                                    placeholder="Teléfono celular"
                                    value={data.celular}
                                    onChange={(e) => setData('celular', e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className={labelClass}>Web Site</label>
                                <input
                                    type="text"
                                    placeholder="https://www.agencia.com"
                                    value={data.web_site}
                                    onChange={(e) => setData('web_site', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <button
                            type="button"
                            onClick={cerrarFormulario}
                            className="px-5 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                        >
                            Regresar / Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-6 py-2.5 text-sm font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50 shadow-xs"
                        >
                            {editandoId ? 'Actualizar Agencia' : 'Guardar Agencia'}
                        </button>
                    </div>
                </form>
            ) : (
                /* ================= TABLA DE AGENCIAS ================= */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Agencias Registradas ({filtrados.length})
                        </h3>

                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar razón social, contacto, teléfono o correo..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-[#0277bd] text-white">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Razón Social</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Contacto</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Teléfonos</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Correo / Web</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginados.length > 0 ? (
                                    paginados.map((ag) => (
                                        <tr key={ag.id} className="hover:bg-sky-50/50">
                                            <td className="px-4 py-3 text-sm font-bold text-[#0277bd]">
                                                {ag.razon_social}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-medium text-gray-700">
                                                {ag.contacto || '-'}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                {ag.telefono && (
                                                    <div className="flex items-center gap-1">
                                                        <Phone className="w-3 h-3 text-gray-400" /> {ag.telefono}
                                                    </div>
                                                )}
                                                {ag.celular && (
                                                    <div className="text-gray-500">Cel: {ag.celular}</div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                {ag.correo && (
                                                    <div className="flex items-center gap-1">
                                                        <Mail className="w-3 h-3 text-gray-400" /> {ag.correo}
                                                    </div>
                                                )}
                                                {ag.web_site && (
                                                    <a
                                                        href={
                                                            ag.web_site.startsWith('http')
                                                                ? ag.web_site
                                                                : `https://${ag.web_site}`
                                                        }
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 text-[#0277bd] hover:underline mt-0.5"
                                                    >
                                                        <Globe className="w-3 h-3" /> {ag.web_site}
                                                    </a>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                                                <button
                                                    onClick={() => abrirEditar(ag)}
                                                    className="p-1.5 text-[#0277bd] hover:bg-sky-50 rounded-lg"
                                                    title="Editar"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm(`¿Eliminar la agencia "${ag.razon_social}"?`) &&
                                                        destroy(route('rh.agencias.destroy', ag.id))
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
                                        <td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-400">
                                            No hay agencias registradas aún.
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
        </div>
    );
}