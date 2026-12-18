import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

const TIPOS_ZONA = ['CASA', 'OFICINA', 'BODEGA'];

export default function ZonasIndex({ zonas = [] }) {
    const [busqueda, setBusqueda] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);

    const form = useForm({
        tipo_zona: 'OFICINA',
        nombre: '',
        ubicacion: '',
    });

    const filtradas = zonas.filter((z) => {
        if (!busqueda.trim()) return true;
        const q = busqueda.toLowerCase();
        return (
            (z.nombre || '').toLowerCase().includes(q) ||
            (z.tipo_zona || '').toLowerCase().includes(q) ||
            (z.ubicacion || '').toLowerCase().includes(q)
        );
    });

    const abrirNueva = () => {
        setEditandoId(null);
        form.reset();
        form.setData('tipo_zona', 'OFICINA');
        setModalOpen(true);
    };

    const abrirEditar = (z) => {
        setEditandoId(z.id);
        form.setData({
            tipo_zona: z.tipo_zona || 'OFICINA',
            nombre: z.nombre || '',
            ubicacion: z.ubicacion || '',
        });
        setModalOpen(true);
    };

    const guardar = (e) => {
        e.preventDefault();
        if (editandoId) {
            form.put(route('mantenimiento.zonas.update', editandoId), {
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post(route('mantenimiento.zonas.store'), {
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const eliminar = (z) => {
        if (!confirm(`¿Eliminar la zona "${z.nombre}"?`)) return;
        router.delete(route('mantenimiento.zonas.destroy', z.id));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Zonas de Trabajo" />

            <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Zonas de Trabajo</h1>
                        <p className="text-sm text-slate-500">
                            Catálogo de áreas y ubicaciones enlazadas a Mantenimiento.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Buscar zona..."
                            className="rounded-lg border-slate-300 text-sm shadow-sm"
                        />
                        <Link
                            href={route('mantenimiento.index')}
                            className="rounded-lg bg-slate-700 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                        >
                            Regresar a Mantenimiento
                        </Link>
                        <button
                            onClick={abrirNueva}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            + Agregar Zona
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-blue-700 text-white">
                            <tr>
                                <th className="px-4 py-3 text-left font-semibold">Área / Lugar de Trabajo</th>
                                <th className="px-4 py-3 text-center font-semibold">Tipo de Zona</th>
                                <th className="px-4 py-3 text-left font-semibold">Ubicación</th>
                                <th className="px-4 py-3 text-center font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtradas.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                                        No hay zonas de trabajo registradas.
                                    </td>
                                </tr>
                            ) : (
                                filtradas.map((z) => (
                                    <tr key={z.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-2.5 font-semibold text-blue-700">
                                            <button onClick={() => abrirEditar(z)} className="hover:underline">
                                                {z.nombre}
                                            </button>
                                        </td>
                                        <td className="px-4 py-2.5 text-center">
                                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                                                {z.tipo_zona}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2.5 text-slate-700">{z.ubicacion || '-'}</td>
                                        <td className="px-4 py-2.5 text-center space-x-3">
                                            <button
                                                onClick={() => abrirEditar(z)}
                                                className="text-blue-600 hover:underline text-xs font-semibold"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => eliminar(z)}
                                                className="text-red-600 hover:underline text-xs font-semibold"
                                            >
                                                Borrar
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b pb-2">
                            <h2 className="text-lg font-bold text-slate-800">
                                {editandoId ? 'Editar Zona de Trabajo' : 'Nueva Zona de Trabajo'}
                            </h2>
                            <button
                                onClick={() => setModalOpen(false)}
                                className="text-slate-400 hover:text-slate-700 text-xl font-bold"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={guardar} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Zona de trabajo
                                </label>
                                <select
                                    value={form.data.tipo_zona}
                                    onChange={(e) => form.setData('tipo_zona', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                >
                                    {TIPOS_ZONA.map((t) => (
                                        <option key={t} value={t}>
                                            {t}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Área de trabajo
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={form.data.nombre}
                                    onChange={(e) => form.setData('nombre', e.target.value)}
                                    placeholder="Ej. Cuarto de baño, Bodega principal"
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">Ubicación</label>
                                <input
                                    type="text"
                                    value={form.data.ubicacion}
                                    onChange={(e) => form.setData('ubicacion', e.target.value)}
                                    placeholder="Ej. Cuarto azul, Showroom"
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {form.processing ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}