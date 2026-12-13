import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Tags, Pencil, Trash2 } from 'lucide-react';

export default function Subfamilias({ subfamilias, areas }) {
    const [editandoId, setEditandoId] = useState(null);
    const [areaFiltroId, setAreaFiltroId] = useState(areas[0]?.id || '');

    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm({
        familia_id: areas[0]?.familias[0]?.id || '',
        clave: '',
        nombre: '',
        descripcion: '',
    });

    const areaActual = areas.find((a) => Number(a.id) === Number(areaFiltroId));
    const familiasDisponibles = areaActual ? areaActual.familias : [];

    const handleAreaChange = (nuevoAreaId) => {
        setAreaFiltroId(nuevoAreaId);
        const areaObj = areas.find((a) => Number(a.id) === Number(nuevoAreaId));
        setData('familia_id', areaObj?.familias[0]?.id || '');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            put(route('catalogos.subfamilias.update', editandoId), { onSuccess: () => cancelar() });
        } else {
            post(route('catalogos.subfamilias.store'), {
                onSuccess: () => reset('clave', 'nombre', 'descripcion'),
            });
        }
    };

    const editar = (sub) => {
        setEditandoId(sub.id);
        setAreaFiltroId(sub.familia?.area_id || '');
        setData({
            familia_id: sub.familia_id,
            clave: sub.clave || '',
            nombre: sub.nombre,
            descripcion: sub.descripcion || '',
        });
    };

    const cancelar = () => {
        setEditandoId(null);
        reset('clave', 'nombre', 'descripcion');
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-2xl font-bold text-gray-800">Catálogo de Subfamilias</h2>}>
            <Head title="Subfamilias" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm h-fit">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
                        <Tags className="w-5 h-5 text-[#0277bd]" />
                        <h3 className="text-lg font-bold text-gray-800">
                            {editandoId ? 'Editar Subfamilia' : 'Nueva Subfamilia'}
                        </h3>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">1. Filtrar por Área</label>
                            <select
                                value={areaFiltroId}
                                onChange={(e) => handleAreaChange(e.target.value)}
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                            >
                                <option value="">-- Selecciona Área --</option>
                                {areas.map((a) => (
                                    <option key={a.id} value={a.id}>{a.nombre}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">2. Familia Perteneciente *</label>
                            <select
                                value={data.familia_id}
                                onChange={(e) => setData('familia_id', e.target.value)}
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                            >
                                <option value="">-- Selecciona Familia --</option>
                                {familiasDisponibles.map((f) => (
                                    <option key={f.id} value={f.id}>
                                        {f.clave ? `[${f.clave}] ` : ''}{f.nombre}
                                    </option>
                                ))}
                            </select>
                            {errors.familia_id && <p className="text-red-500 text-xs mt-1">{errors.familia_id}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">3. Clave de Subfamilia *</label>
                            <input
                                type="text"
                                placeholder="Ej: SUB-P26, SUB-INAL"
                                value={data.clave}
                                onChange={(e) => setData('clave', e.target.value.toUpperCase())}
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm font-mono uppercase focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                            {errors.clave && <p className="text-red-500 text-xs mt-1">{errors.clave}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">4. Nombre de Subfamilia *</label>
                            <input
                                type="text"
                                placeholder="Ej: Pitch 2.6 Indoor, Inalámbrico de Mano"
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
                                type="submit"
                                disabled={processing}
                                className="flex-1 bg-[#0277bd] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#01579b] disabled:opacity-50"
                            >
                                {editandoId ? 'Actualizar' : 'Guardar Subfamilia'}
                            </button>
                            {editandoId && (
                                <button type="button" onClick={cancelar} className="bg-gray-100 text-gray-700 px-4 py-2.5 rounded-lg text-sm">
                                    Cancelar
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 pb-3 border-b border-gray-100">
                        Subfamilias Registradas ({subfamilias.length})
                    </h3>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Clave</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Jerarquía (Área / Familia)</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Subfamilia</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {subfamilias.map((sub) => (
                                    <tr key={sub.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-xs font-mono font-bold text-gray-700">
                                            {sub.clave || '-'}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-gray-600">
                                            <span className="font-semibold text-blue-700">{sub.familia?.area?.nombre}</span>
                                            {' / '}
                                            <span className="font-semibold text-sky-700">{sub.familia?.nombre}</span>
                                        </td>
                                        <td className="px-4 py-3 text-sm font-bold text-gray-900">{sub.nombre}</td>
                                        <td className="px-4 py-3 text-right space-x-2">
                                            <button onClick={() => editar(sub)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg">
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => confirm(`¿Eliminar "${sub.nombre}"?`) && destroy(route('catalogos.subfamilias.destroy', sub.id))}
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
            </div>
        </AuthenticatedLayout>
    );
}