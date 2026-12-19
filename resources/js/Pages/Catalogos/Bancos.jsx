import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Landmark, Pencil, Trash2, Plus, X } from 'lucide-react';

export default function Bancos({ bancos = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm({
        clave: '',
        nombre: '',
        cuenta: '',
        fecha_corte: '',
        movimientos: '',
        saldo: '',
    });

    const abrirNuevo = () => {
        setEditandoId(null);
        reset();
        setModalOpen(true);
    };

    const cerrarModal = () => {
        setModalOpen(false);
        setEditandoId(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            put(route('catalogos.bancos.update', editandoId), { onSuccess: () => cerrarModal() });
        } else {
            post(route('catalogos.bancos.store'), { onSuccess: () => cerrarModal() });
        }
    };

    const editar = (b) => {
        setEditandoId(b.id);
        setData({
            clave: b.clave,
            nombre: b.nombre,
            cuenta: b.cuenta,
            fecha_corte: b.fecha_corte || '',
            movimientos: b.movimientos || '',
            saldo: b.saldo || '',
        });
        setModalOpen(true);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-gray-800">Catálogo de Bancos</h2>
                    <button
                        type="button"
                        onClick={abrirNuevo}
                        className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Nuevo Banco</span>
                        <span className="sm:hidden">Nuevo</span>
                    </button>
                </div>
            }
        >
            <Head title="Bancos" />

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-gray-800 mb-4 pb-3 border-b border-gray-100">
                    Cuentas Bancarias ({bancos.length})
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Clave / Banco</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Cuenta</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Corte</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Saldo</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {bancos.map((b) => (
                                <tr key={b.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">
                                        <span className="text-xs font-mono font-bold text-[#0277bd]">{b.clave}</span>
                                        <div className="text-sm font-bold text-gray-900">{b.nombre}</div>
                                    </td>
                                    <td className="px-4 py-3 text-xs font-mono text-gray-700">{b.cuenta}</td>
                                    <td className="px-4 py-3 text-xs text-gray-600">{b.fecha_corte || '-'}</td>
                                    <td className="px-4 py-3 text-right text-sm font-bold text-emerald-700">
                                        ${Number(b.saldo || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                                        <button onClick={() => editar(b)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg">
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() =>
                                                confirm(`¿Eliminar el banco "${b.nombre}"?`) &&
                                                destroy(route('catalogos.bancos.destroy', b.id))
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
                                <Landmark className="w-5 h-5 text-[#0277bd]" />
                                <h3 className="text-lg font-bold text-gray-800">
                                    {editandoId ? 'Editar Banco' : 'Agregar Banco'}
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

                        <form onSubmit={handleSubmit} className="space-y-3.5">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Clave *</label>
                                <input
                                    type="text"
                                    placeholder="Clave"
                                    value={data.clave}
                                    onChange={(e) => setData('clave', e.target.value.toUpperCase())}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm font-mono uppercase focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {errors.clave && <p className="text-red-500 text-xs mt-1">{errors.clave}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Nombre *</label>
                                <input
                                    type="text"
                                    placeholder="Ej: BBVA, Banorte, Santander"
                                    value={data.nombre}
                                    onChange={(e) => setData('nombre', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {errors.nombre && <p className="text-red-500 text-xs mt-1">{errors.nombre}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Cuenta *</label>
                                <input
                                    type="text"
                                    placeholder="Número de cuenta / CLABE"
                                    value={data.cuenta}
                                    onChange={(e) => setData('cuenta', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {errors.cuenta && <p className="text-red-500 text-xs mt-1">{errors.cuenta}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Fecha de Corte</label>
                                <input
                                    type="date"
                                    value={data.fecha_corte}
                                    onChange={(e) => setData('fecha_corte', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Movimientos</label>
                                <input
                                    type="text"
                                    placeholder="Observaciones / Movimientos"
                                    value={data.movimientos}
                                    onChange={(e) => setData('movimientos', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Saldo ($)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="0.00"
                                    value={data.saldo}
                                    onChange={(e) => setData('saldo', e.target.value)}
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
                                    {editandoId ? 'Actualizar' : 'Guardar Banco'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}