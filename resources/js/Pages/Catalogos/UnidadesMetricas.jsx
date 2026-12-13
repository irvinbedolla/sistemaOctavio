import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Scale, Pencil, Trash2 } from 'lucide-react';

export default function UnidadesMetricas({ unidades = [] }) {
    const [editandoId, setEditandoId] = useState(null);
    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm({
        clave: '',
        nombre: '',
        abreviatura: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            put(route('catalogos.unidades-metricas.update', editandoId), { onSuccess: () => cancelar() });
        } else {
            post(route('catalogos.unidades-metricas.store'), { onSuccess: () => reset() });
        }
    };

    const editar = (u) => {
        setEditandoId(u.id);
        setData({ clave: u.clave, nombre: u.nombre, abreviatura: u.abreviatura });
    };

    const cancelar = () => { setEditandoId(null); reset(); };

    return (
        <AuthenticatedLayout header={<h2 className="text-2xl font-bold text-gray-800">Unidades Métricas</h2>}>
            <Head title="Unidades Métricas" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm h-fit">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
                        <Scale className="w-5 h-5 text-[#0277bd]" />
                        <h3 className="text-lg font-bold text-gray-800">{editandoId ? 'Editar Unidad' : 'Nueva Unidad Métrica'}</h3>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase">Clave (SAT / Interna) *</label>
                            <input type="text" placeholder="Ej: KGM, LTR, H87" value={data.clave} onChange={(e) => setData('clave', e.target.value.toUpperCase())} className="mt-1 block w-full rounded-lg border-gray-300 text-sm font-mono uppercase focus:border-[#0277bd] focus:ring-[#0277bd]" />
                            {errors.clave && <p className="text-red-500 text-xs mt-1">{errors.clave}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase">Nombre *</label>
                            <input type="text" placeholder="Ej: Kilogramo, Litro, Pieza" value={data.nombre} onChange={(e) => setData('nombre', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]" />
                            {errors.nombre && <p className="text-red-500 text-xs mt-1">{errors.nombre}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase">Abreviatura *</label>
                            <input type="text" placeholder="Ej: kg, L, pza" value={data.abreviatura} onChange={(e) => setData('abreviatura', e.target.value)} className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]" />
                            {errors.abreviatura && <p className="text-red-500 text-xs mt-1">{errors.abreviatura}</p>}
                        </div>
                        <div className="flex gap-2 pt-2">
                            <button type="submit" disabled={processing} className="flex-1 bg-[#0277bd] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#01579b]">{editandoId ? 'Actualizar' : 'Guardar Unidad'}</button>
                            {editandoId && <button type="button" onClick={cancelar} className="bg-gray-100 text-gray-700 px-4 py-2.5 rounded-lg text-sm">Cancelar</button>}
                        </div>
                    </form>
                </div>

                <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 pb-3 border-b border-gray-100">Unidades Registradas ({unidades.length})</h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Clave</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Nombre</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Abreviatura</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {unidades.map((u) => (
                                    <tr key={u.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-xs font-mono font-bold text-[#0277bd]">{u.clave}</td>
                                        <td className="px-4 py-3 text-sm font-bold text-gray-900">{u.nombre}</td>
                                        <td className="px-4 py-3 text-xs font-semibold text-gray-600">{u.abreviatura}</td>
                                        <td className="px-4 py-3 text-right space-x-2">
                                            <button onClick={() => editar(u)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                                            <button onClick={() => confirm(`¿Eliminar "${u.nombre}"?`) && destroy(route('catalogos.unidades-metricas.destroy', u.id))} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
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