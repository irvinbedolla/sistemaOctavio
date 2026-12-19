import React, { useState, useRef } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import {
    MapPin,
    Pencil,
    Trash2,
    FileText,
    Image as ImageIcon,
    Search,
    ExternalLink,
    Plus,
    X,
} from 'lucide-react';

const TIPOS_SALON = [
    'Salón Cerrado',
    'Jardín / Aire Libre',
    'Hotel / Centro de Convenciones',
    'Foro / Auditorio',
    'Terraza',
    'Hacienda / Quinta',
    'Otro',
];

export default function Venues({ venues = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [busqueda, setBusqueda] = useState('');
    const [imagenActualUrl, setImagenActualUrl] = useState(null);
    const [pdfActualUrl, setPdfActualUrl] = useState(null);

    const imagenInputRef = useRef(null);
    const pdfInputRef = useRef(null);

    const { data, setData, post, delete: destroy, reset, errors, processing } = useForm({
        clave: '',
        nombre: '',
        direccion: '',
        tipo_salon: '',
        imagen: null,
        pdf: null,
    });

    const limpiarInputsArchivo = () => {
        if (imagenInputRef.current) imagenInputRef.current.value = '';
        if (pdfInputRef.current) pdfInputRef.current.value = '';
    };

    const abrirNuevo = () => {
        setEditandoId(null);
        setImagenActualUrl(null);
        setPdfActualUrl(null);
        reset();
        limpiarInputsArchivo();
        setModalOpen(true);
    };

    const cerrarModal = () => {
        setModalOpen(false);
        setEditandoId(null);
        setImagenActualUrl(null);
        setPdfActualUrl(null);
        reset();
        limpiarInputsArchivo();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editandoId) {
            router.post(
                route('catalogos.venues.update', editandoId),
                {
                    _method: 'put',
                    ...data,
                },
                {
                    forceFormData: true,
                    onSuccess: () => cerrarModal(),
                }
            );
        } else {
            post(route('catalogos.venues.store'), {
                forceFormData: true,
                onSuccess: () => cerrarModal(),
            });
        }
    };

    const editar = (venue) => {
        setEditandoId(venue.id);
        setImagenActualUrl(venue.imagen_path ? `/storage/${venue.imagen_path}` : null);
        setPdfActualUrl(venue.pdf_path ? `/storage/${venue.pdf_path}` : null);
        limpiarInputsArchivo();
        setData({
            clave: venue.clave,
            nombre: venue.nombre,
            direccion: venue.direccion || '',
            tipo_salon: venue.tipo_salon || '',
            imagen: null,
            pdf: null,
        });
        setModalOpen(true);
    };

    const venuesFiltrados = venues.filter(
        (v) =>
            v.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
            v.clave.toLowerCase().includes(busqueda.toLowerCase()) ||
            (v.tipo_salon || '').toLowerCase().includes(busqueda.toLowerCase()) ||
            (v.direccion || '').toLowerCase().includes(busqueda.toLowerCase())
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-gray-800">Catálogo de Venues / Salones</h2>
                    <button
                        type="button"
                        onClick={abrirNuevo}
                        className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Nuevo Salón</span>
                        <span className="sm:hidden">Nuevo</span>
                    </button>
                </div>
            }
        >
            <Head title="Venues / Salones" />

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800">
                        Salones Registrados ({venuesFiltrados.length})
                    </h3>

                    <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Buscar clave, salón o tipo..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border-gray-300 focus:border-[#0277bd] focus:ring-[#0277bd]"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Imagen</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Clave / Salón</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Tipo</th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">PDF</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {venuesFiltrados.length > 0 ? (
                                venuesFiltrados.map((venue) => (
                                    <tr key={venue.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {venue.imagen_path ? (
                                                <a
                                                    href={`/storage/${venue.imagen_path}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    <img
                                                        src={`/storage/${venue.imagen_path}`}
                                                        alt={venue.nombre}
                                                        className="w-12 h-12 object-cover rounded-lg border border-gray-200 hover:opacity-80"
                                                    />
                                                </a>
                                            ) : (
                                                <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                                                    <ImageIcon className="w-5 h-5" />
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs font-mono font-bold text-[#0277bd]">
                                                {venue.clave}
                                            </span>
                                            <div className="text-sm font-bold text-gray-900">
                                                {venue.nombre}
                                            </div>
                                            <div className="text-xs text-gray-500 truncate max-w-xs">
                                                {venue.direccion || 'Sin dirección registrada'}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-sky-50 text-[#0277bd]">
                                                {venue.tipo_salon}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            {venue.pdf_path ? (
                                                <a
                                                    href={`/storage/${venue.pdf_path}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg"
                                                    title="Abrir PDF"
                                                >
                                                    <FileText className="w-3.5 h-3.5" />
                                                    PDF
                                                    <ExternalLink className="w-3 h-3" />
                                                </a>
                                            ) : (
                                                <span className="text-xs text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                                            <button
                                                onClick={() => editar(venue)}
                                                className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                title="Editar"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() =>
                                                    confirm(`¿Eliminar el salón "${venue.nombre}"?`) &&
                                                    destroy(route('catalogos.venues.destroy', venue.id))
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
                                        No hay salones registrados.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <MapPin className="w-5 h-5 text-[#0277bd]" />
                                <h3 className="text-lg font-bold text-gray-800">
                                    {editandoId ? 'Editar Salón' : 'Registrar Salón'}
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
                                    Clave *
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ej: SAL-001"
                                    value={data.clave}
                                    onChange={(e) => setData('clave', e.target.value.toUpperCase())}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm font-mono uppercase focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {errors.clave && <p className="text-red-500 text-xs mt-1">{errors.clave}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Nombre *
                                </label>
                                <input
                                    type="text"
                                    placeholder="Nombre del salón o venue"
                                    value={data.nombre}
                                    onChange={(e) => setData('nombre', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {errors.nombre && <p className="text-red-500 text-xs mt-1">{errors.nombre}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Dirección
                                </label>
                                <input
                                    type="text"
                                    placeholder="Dirección completa o ubicación"
                                    value={data.direccion}
                                    onChange={(e) => setData('direccion', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {errors.direccion && <p className="text-red-500 text-xs mt-1">{errors.direccion}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Tipo de Salón *
                                </label>
                                <select
                                    value={data.tipo_salon}
                                    onChange={(e) => setData('tipo_salon', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                >
                                    <option value="">Seleccione</option>
                                    {TIPOS_SALON.map((tipo) => (
                                        <option key={tipo} value={tipo}>
                                            {tipo}
                                        </option>
                                    ))}
                                </select>
                                {errors.tipo_salon && <p className="text-red-500 text-xs mt-1">{errors.tipo_salon}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    Imagen (JPG, PNG, WEBP)
                                </label>
                                <input
                                    ref={imagenInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => setData('imagen', e.target.files[0])}
                                    className="mt-1 block w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-[#0277bd] hover:file:bg-sky-100"
                                />
                                {imagenActualUrl && !data.imagen && (
                                    <div className="mt-2">
                                        <img
                                            src={imagenActualUrl}
                                            alt="Vista previa"
                                            className="h-20 w-32 object-cover rounded-lg border border-gray-200"
                                        />
                                    </div>
                                )}
                                {errors.imagen && <p className="text-red-500 text-xs mt-1">{errors.imagen}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">
                                    PDF (Plano / Ficha Técnica)
                                </label>
                                <input
                                    ref={pdfInputRef}
                                    type="file"
                                    accept="application/pdf"
                                    onChange={(e) => setData('pdf', e.target.files[0])}
                                    className="mt-1 block w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-[#0277bd] hover:file:bg-sky-100"
                                />
                                {pdfActualUrl && !data.pdf && (
                                    <a
                                        href={pdfActualUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-xs text-[#0277bd] hover:underline mt-1.5 font-medium"
                                    >
                                        <FileText className="w-3.5 h-3.5" /> Ver PDF guardado actualmente
                                    </a>
                                )}
                                {errors.pdf && <p className="text-red-500 text-xs mt-1">{errors.pdf}</p>}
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
                                    {editandoId ? 'Actualizar Salón' : 'Guardar Salón'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}