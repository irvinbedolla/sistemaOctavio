import React, { useState, useRef } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { Navigation, Pencil, Trash2, FileText, ExternalLink, MapPin, Plus, X } from 'lucide-react';

export default function Ubicaciones({ ubicaciones = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const pdfInputRef = useRef(null);
    const { data, setData, post, delete: destroy, reset, errors, processing } = useForm({
        nombre: '',
        direccion: '',
        coordenadas: '',
        pdf: null,
    });

    const abrirNuevo = () => {
        setEditandoId(null);
        reset();
        if (pdfInputRef.current) pdfInputRef.current.value = '';
        setModalOpen(true);
    };

    const cerrarModal = () => {
        setModalOpen(false);
        setEditandoId(null);
        reset();
        if (pdfInputRef.current) pdfInputRef.current.value = '';
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            router.post(
                route('catalogos.ubicaciones.update', editandoId),
                { _method: 'put', ...data },
                {
                    forceFormData: true,
                    onSuccess: () => cerrarModal(),
                }
            );
        } else {
            post(route('catalogos.ubicaciones.store'), {
                forceFormData: true,
                onSuccess: () => cerrarModal(),
            });
        }
    };

    const editar = (u) => {
        setEditandoId(u.id);
        setData({
            nombre: u.nombre,
            direccion: u.direccion || '',
            coordenadas: u.coordenadas || '',
            pdf: null,
        });
        setModalOpen(true);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-gray-800">Catálogo de Ubicaciones</h2>
                    <button
                        type="button"
                        onClick={abrirNuevo}
                        className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Nueva Ubicación</span>
                        <span className="sm:hidden">Nueva</span>
                    </button>
                </div>
            }
        >
            <Head title="Ubicaciones" />

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-gray-800 mb-4 pb-3 border-b border-gray-100">
                    Ubicaciones Registradas ({ubicaciones.length})
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Ubicación / Dirección</th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Mapa</th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">PDF</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {ubicaciones.map((u) => {
                                const mapsUrl = u.coordenadas?.startsWith('http')
                                    ? u.coordenadas
                                    : u.coordenadas
                                    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(u.coordenadas)}`
                                    : null;
                                return (
                                    <tr key={u.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <div className="text-sm font-bold text-gray-900">{u.nombre}</div>
                                            <div className="text-xs text-gray-500">{u.direccion || '-'}</div>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {mapsUrl ? (
                                                <a
                                                    href={mapsUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg hover:bg-blue-100"
                                                >
                                                    <MapPin className="w-3.5 h-3.5" /> Ver Mapa
                                                </a>
                                            ) : (
                                                '-'
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {u.pdf_path ? (
                                                <a
                                                    href={`/storage/${u.pdf_path}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-50 px-2.5 py-1 rounded-lg hover:bg-red-100"
                                                >
                                                    <FileText className="w-3.5 h-3.5" /> PDF <ExternalLink className="w-3 h-3" />
                                                </a>
                                            ) : (
                                                '-'
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                                            <button
                                                onClick={() => editar(u)}
                                                className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() =>
                                                    confirm(`¿Eliminar "${u.nombre}"?`) &&
                                                    destroy(route('catalogos.ubicaciones.destroy', u.id))
                                                }
                                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <Navigation className="w-5 h-5 text-[#0277bd]" />
                                <h3 className="text-lg font-bold text-gray-800">
                                    {editandoId ? 'Editar Ubicación' : 'Agregar Ubicación'}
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
                                <label className="block text-xs font-bold text-gray-700 uppercase">Nombre *</label>
                                <input
                                    type="text"
                                    placeholder="Nombre de la ubicación / bodega"
                                    value={data.nombre}
                                    onChange={(e) => setData('nombre', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {errors.nombre && <p className="text-red-500 text-xs mt-1">{errors.nombre}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Dirección</label>
                                <input
                                    type="text"
                                    placeholder="Dirección completa"
                                    value={data.direccion}
                                    onChange={(e) => setData('direccion', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Coordenadas Google Maps</label>
                                <input
                                    type="text"
                                    placeholder="Ej: 19.705950, -101.194982 o URL"
                                    value={data.coordenadas}
                                    onChange={(e) => setData('coordenadas', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">PDF (Croquis / Permiso)</label>
                                <input
                                    ref={pdfInputRef}
                                    type="file"
                                    accept="application/pdf"
                                    onChange={(e) => setData('pdf', e.target.files[0])}
                                    className="mt-1 block w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-[#0277bd]"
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
                                    {editandoId ? 'Actualizar' : 'Guardar Ubicación'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}