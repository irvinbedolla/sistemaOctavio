import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { GitBranch, Pencil, Trash2, Plus, X } from 'lucide-react';

export default function Familias({ familias = [], areas = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);

    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm({
        area_id: areas[0]?.id || '',
        clave: '',
        nombre: '',
        descripcion: '',
    });

    const abrirNuevo = () => {
        setEditandoId(null);
        reset();
        setData('area_id', areas[0]?.id || '');
        setModalOpen(true);
    };

    const cerrarModal = () => {
        setModalOpen(false);
        setEditandoId(null);
        reset();
        setData('area_id', areas[0]?.id || '');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            put(route('catalogos.familias.update', editandoId), { onSuccess: () => cerrarModal() });
        } else {
            post(route('catalogos.familias.store'), {
                onSuccess: () => cerrarModal(),
            });
        }
    };

    const editar = (fam) => {
        setEditandoId(fam.id);
        setData({
            area_id: fam.area_id,
            clave: fam.clave || '',
            nombre: fam.nombre,
            descripcion: fam.descripcion || '',
        });
        setModalOpen(true);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-gray-800">Catálogo de Familias</h2>
                    <button
                        type="button"
                        onClick={abrirNuevo}
                        className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Nueva Familia</span>
                        <span className="sm:hidden">Nueva</span>
                    </button>
                </div>
            }
        >
            <Head title="Familias" />

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-gray-800 mb-4 pb-3 border-b border-gray-100">
                    Familias Registradas ({familias.length})
                </h3>

                {errors.error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                        {errors.error}
                    </div>
                )}

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Clave</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Área</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Familia</th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Subfamilias</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {familias.map((fam) => (
                                <tr key={fam.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 text-xs font-mono font-bold text-gray-700">
                                        {fam.clave || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                        <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700">
                                            {fam.area?.nombre}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm font-bold text-gray-900">{fam.nombre}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-sky-100 text-[#0277bd]">
                                            {fam.subfamilias_count}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                                        <button
                                            onClick={() => editar(fam)}
                                            className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() =>
                                                confirm(`¿Eliminar la familia "${fam.nombre}"?`) &&
                                                destroy(route('catalogos.familias.destroy', fam.id))
                                            }
                                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <GitBranch className="w-5 h-5 text-[#0277bd]" />
                                <h3 className="text-lg font-bold text-gray-800">
                                    {editandoId ? 'Editar Familia' : 'Nueva Familia'}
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
                                <label className="block text-sm font-medium text-gray-700">Área Perteneciente *</label>
                                <select
                                    value={data.area_id}
                                    onChange={(e) => setData('area_id', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                >
                                    <option value="">-- Selecciona un Área --</option>
                                    {areas.map((area) => (
                                        <option key={area.id} value={area.id}>
                                            {area.nombre}
                                        </option>
                                    ))}
                                </select>
                                {errors.area_id && <p className="text-red-500 text-xs mt-1">{errors.area_id}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Clave de Familia *</label>
                                <input
                                    type="text"
                                    placeholder="Ej: FAM-LED, FAM-AUD"
                                    value={data.clave}
                                    onChange={(e) => setData('clave', e.target.value.toUpperCase())}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm font-mono uppercase focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {errors.clave && <p className="text-red-500 text-xs mt-1">{errors.clave}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Nombre de la Familia *</label>
                                <input
                                    type="text"
                                    placeholder="Ej: Pantalla de LED, Micrófonos, Bocinas"
                                    value={data.nombre}
                                    onChange={(e) => setData('nombre', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {errors.nombre && <p className="text-red-500 text-xs mt-1">{errors.nombre}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Descripción</label>
                                <input
                                    type="text"
                                    placeholder="Opcional"
                                    value={data.descripcion}
                                    onChange={(e) => setData('descripcion', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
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
                                    className="flex-1 bg-[#0277bd] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#01579b] disabled:opacity-50"
                                >
                                    {editandoId ? 'Actualizar' : 'Guardar Familia'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}