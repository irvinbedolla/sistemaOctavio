import React, { useState, useMemo, useRef } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import {
    GraduationCap,
    Plus,
    Pencil,
    Trash2,
    X,
    FileText,
    Calendar,
    Users,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const ESTATUS_OPCIONES = ['Espera', 'Programado', 'En Curso', 'Completado', 'Cancelado'];

const badgeEstatus = (estatus) => {
    const mapa = {
        Espera: 'bg-amber-100 text-amber-800',
        Programado: 'bg-sky-100 text-sky-800',
        'En Curso': 'bg-indigo-100 text-indigo-800',
        Completado: 'bg-emerald-100 text-emerald-800',
        Cancelado: 'bg-red-100 text-red-800',
    };
    return mapa[estatus] || 'bg-gray-100 text-gray-700';
};

export default function Index({
    capacitaciones = [],
    departamentos = [],
    usuarios = [],
    esAdmin = false,
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editando, setEditando] = useState(null);
    const [pdfsActuales, setPdfsActuales] = useState({});

    const cursoRef = useRef(null);
    const temarioRef = useRef(null);
    const evaluacionRef = useRef(null);

    const { data, setData, post, reset, errors, processing, clearErrors } = useForm({
        departamento_id: '',
        nombre_curso: '',
        temario_objetivos: '',
        evaluacion: '',
        instructor: '',
        empresa_representa: '',
        lugar: '',
        fecha: new Date().toISOString().split('T')[0],
        horario: '09:00',
        duracion: '',
        participantes_texto: '',
        documentos_obtenidos: '',
        material_trabajo: '',
        estatus: 'Programado',
        todos_usuarios: false,
        user_ids: [],
        curso_pdf: null,
        temario_pdf: null,
        evaluacion_pdf: null,
    });

    const limpiarInputsArchivo = () => {
        if (cursoRef.current) cursoRef.current.value = '';
        if (temarioRef.current) temarioRef.current.value = '';
        if (evaluacionRef.current) evaluacionRef.current.value = '';
    };

    const filasProcesadas = useMemo(
        () =>
            capacitaciones.map((c) => ({
                ...c,
                departamentoNombre: c.departamento?.nombre || 'Sin departamento',
                usuariosTexto: c.todos_usuarios
                    ? 'Todos los usuarios'
                    : (c.usuarios || []).map((u) => u.name).join(', ') || c.participantes_texto || '-',
            })),
        [capacitaciones]
    );

    const pag = useClientPagination(
        filasProcesadas,
        ['folio', 'nombre_curso', 'departamentoNombre', 'instructor', 'lugar', 'usuariosTexto', 'estatus'],
        15
    );

    const abrirNuevo = () => {
        setEditando(null);
        setPdfsActuales({});
        clearErrors();
        reset();
        setData((prev) => ({
            ...prev,
            fecha: new Date().toISOString().split('T')[0],
            horario: '09:00',
            estatus: 'Programado',
            todos_usuarios: false,
            user_ids: [],
        }));
        limpiarInputsArchivo();
        setModalOpen(true);
    };

    const abrirEditar = (c) => {
        setEditando(c);
        clearErrors();
        setPdfsActuales({
            curso: c.curso_pdf_path ? `/storage/${c.curso_pdf_path}` : null,
            temario: c.temario_pdf_path ? `/storage/${c.temario_pdf_path}` : null,
            evaluacion: c.evaluacion_pdf_path ? `/storage/${c.evaluacion_pdf_path}` : null,
        });
        limpiarInputsArchivo();
        setData({
            departamento_id: c.departamento_id || '',
            nombre_curso: c.nombre_curso || '',
            temario_objetivos: c.temario_objetivos || '',
            evaluacion: c.evaluacion || '',
            instructor: c.instructor || '',
            empresa_representa: c.empresa_representa || '',
            lugar: c.lugar || '',
            fecha: c.fecha ? String(c.fecha).slice(0, 10) : '',
            horario: c.horario ? String(c.horario).slice(0, 5) : '',
            duracion: c.duracion || '',
            participantes_texto: c.participantes_texto || '',
            documentos_obtenidos: c.documentos_obtenidos || '',
            material_trabajo: c.material_trabajo || '',
            estatus: c.estatus || 'Programado',
            todos_usuarios: Boolean(c.todos_usuarios),
            user_ids: (c.usuarios || []).map((u) => u.id),
            curso_pdf: null,
            temario_pdf: null,
            evaluacion_pdf: null,
        });
        setModalOpen(true);
    };

    const cerrarModal = () => {
        setModalOpen(false);
        setEditando(null);
        setPdfsActuales({});
        reset();
        limpiarInputsArchivo();
    };

    const toggleUsuario = (id) => {
        const existe = data.user_ids.includes(id);
        setData(
            'user_ids',
            existe ? data.user_ids.filter((uid) => uid !== id) : [...data.user_ids, id]
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editando) {
            router.post(
                route('capacitaciones.update', editando.id),
                { _method: 'put', ...data },
                { forceFormData: true, onSuccess: () => cerrarModal() }
            );
        } else {
            post(route('capacitaciones.store'), {
                forceFormData: true,
                onSuccess: () => cerrarModal(),
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <GraduationCap className="w-6 h-6 text-[#0277bd]" />
                        Capacitaciones
                    </h2>
                    {esAdmin && (
                        <button
                            type="button"
                            onClick={abrirNuevo}
                            className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors shrink-0"
                        >
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline">Nueva Capacitación</span>
                            <span className="sm:hidden">Nueva</span>
                        </button>
                    )}
                </div>
            }
        >
            <Head title="Capacitaciones" />

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800">
                        {esAdmin ? 'Cursos Registrados' : 'Mis Capacitaciones'} ({pag.filtrados.length})
                    </h3>
                    <TableToolbar
                        busqueda={pag.busqueda}
                        setBusqueda={pag.setBusqueda}
                        porPagina={pag.porPagina}
                        setPorPagina={pag.setPorPagina}
                        placeholder="Buscar curso, Depto, profesor o lugar..."
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Depto / Fecha</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Curso</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Profesor / Lugar</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Participantes</th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">PDFs</th>
                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Estatus</th>
                                {esAdmin && (
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {pag.paginados.length > 0 ? (
                                pag.paginados.map((c) => (
                                    <tr key={c.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="text-xs font-bold text-[#0277bd] flex items-center gap-1">
                                                {c.departamentoNombre}
                                                {c.estatus !== 'Cancelado' && c.fecha && (
                                                    <Calendar className="w-3.5 h-3.5 text-emerald-600" title="En calendario" />
                                                )}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {c.fecha ? String(c.fecha).slice(0, 10) : '-'}
                                                {c.horario ? ` · ${String(c.horario).slice(0, 5)}` : ''}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="text-sm font-bold text-gray-900">{c.nombre_curso}</div>
                                            <div className="text-xs font-mono text-gray-400">{c.folio}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="text-sm text-gray-800">{c.instructor || '-'}</div>
                                            <div className="text-xs text-gray-500">{c.lugar || '-'}</div>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-gray-700 max-w-xs">
                                            {c.todos_usuarios ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
                                                    <Users className="w-3 h-3" /> Todos los usuarios
                                                </span>
                                            ) : (
                                                <span className="line-clamp-2">{c.usuariosTexto}</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            <div className="inline-flex gap-1">
                                                {c.curso_pdf_path && (
                                                    <a href={`/storage/${c.curso_pdf_path}`} target="_blank" rel="noreferrer" title="PDF Curso" className="p-1 text-red-700 bg-red-50 hover:bg-red-100 rounded">
                                                        <FileText className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                                {c.temario_pdf_path && (
                                                    <a href={`/storage/${c.temario_pdf_path}`} target="_blank" rel="noreferrer" title="PDF Temario" className="p-1 text-sky-700 bg-sky-50 hover:bg-sky-100 rounded">
                                                        <FileText className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                                {c.evaluacion_pdf_path && (
                                                    <a href={`/storage/${c.evaluacion_pdf_path}`} target="_blank" rel="noreferrer" title="PDF Evaluación" className="p-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded">
                                                        <FileText className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                                {!c.curso_pdf_path && !c.temario_pdf_path && !c.evaluacion_pdf_path && (
                                                    <span className="text-xs text-gray-400">-</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${badgeEstatus(c.estatus)}`}>
                                                {c.estatus}
                                            </span>
                                        </td>
                                        {esAdmin && (
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                <button
                                                    onClick={() => abrirEditar(c)}
                                                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                    title="Editar"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm(`¿Eliminar "${c.nombre_curso}"?`) &&
                                                        router.delete(route('capacitaciones.destroy', c.id))
                                                    }
                                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={esAdmin ? 7 : 6} className="px-4 py-8 text-center text-sm text-gray-400">
                                        No hay capacitaciones registradas.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <TablePaginationFooter
                    totalFiltrados={pag.filtrados.length}
                    indiceInicio={pag.indiceInicio}
                    porPagina={pag.porPagina}
                    paginaActual={pag.paginaActual}
                    totalPaginas={pag.totalPaginas}
                    setPaginaActual={pag.setPaginaActual}
                />
            </div>

            {/* MODAL CREAR / EDITAR CAPACITACIÓN */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">
                                {editando ? `Editar ${editando.folio}` : 'Nueva Capacitación'}
                            </h3>
                            <button onClick={cerrarModal} className="p-1 text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Departamento</label>
                                    <select
                                        value={data.departamento_id}
                                        onChange={(e) => setData('departamento_id', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    >
                                        <option value="">-- Seleccione --</option>
                                        {departamentos.map((a) => (
                                            <option key={a.id} value={a.id}>{a.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Nombre del Curso *</label>
                                    <input
                                        type="text"
                                        value={data.nombre_curso}
                                        onChange={(e) => setData('nombre_curso', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                    {errors.nombre_curso && <p className="text-red-500 text-xs mt-1">{errors.nombre_curso}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Temario y Objetivos</label>
                                    <textarea
                                        rows="2"
                                        value={data.temario_objetivos}
                                        onChange={(e) => setData('temario_objetivos', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Evaluación</label>
                                    <textarea
                                        rows="2"
                                        value={data.evaluacion}
                                        onChange={(e) => setData('evaluacion', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Instructor / Facturador</label>
                                    <input
                                        type="text"
                                        value={data.instructor}
                                        onChange={(e) => setData('instructor', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Empresa que Representa</label>
                                    <input
                                        type="text"
                                        value={data.empresa_representa}
                                        onChange={(e) => setData('empresa_representa', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Lugar</label>
                                    <input
                                        type="text"
                                        value={data.lugar}
                                        onChange={(e) => setData('lugar', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Fecha *</label>
                                    <input
                                        type="date"
                                        value={data.fecha}
                                        onChange={(e) => setData('fecha', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                    {errors.fecha && <p className="text-red-500 text-xs mt-1">{errors.fecha}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Horario</label>
                                    <input
                                        type="time"
                                        value={data.horario}
                                        onChange={(e) => setData('horario', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Duración</label>
                                    <input
                                        type="text"
                                        placeholder="Ej: 4 horas"
                                        value={data.duracion}
                                        onChange={(e) => setData('duracion', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Estatus</label>
                                    <select
                                        value={data.estatus}
                                        onChange={(e) => setData('estatus', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    >
                                        {ESTATUS_OPCIONES.map((es) => (
                                            <option key={es} value={es}>{es}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* ETIQUETAR USUARIOS (UNO, VARIOS O TODOS) */}
                            <div className="bg-sky-50/60 border border-sky-200 rounded-lg p-3 space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <label className="text-xs font-bold text-[#01579b] uppercase flex items-center gap-1.5">
                                        <Users className="w-4 h-4" /> Usuarios Etiquetados (Aparece en su Calendario)
                                    </label>
                                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-800 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={data.todos_usuarios}
                                            onChange={(e) => {
                                                setData('todos_usuarios', e.target.checked);
                                                if (e.target.checked) setData('user_ids', []);
                                            }}
                                            className="rounded border-gray-300 text-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                        Seleccionar todos los usuarios
                                    </label>
                                </div>

                                {!data.todos_usuarios && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5 max-h-40 overflow-y-auto pt-1">
                                        {usuarios.map((u) => (
                                            <label
                                                key={u.id}
                                                className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded border border-gray-200 text-xs cursor-pointer hover:bg-gray-50"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={data.user_ids.includes(u.id)}
                                                    onChange={() => toggleUsuario(u.id)}
                                                    className="rounded border-gray-300 text-[#0277bd] focus:ring-[#0277bd]"
                                                />
                                                <span className="truncate">{u.name}</span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Participantes Externos</label>
                                    <input
                                        type="text"
                                        placeholder="Opcional"
                                        value={data.participantes_texto}
                                        onChange={(e) => setData('participantes_texto', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Documentos Obtenidos</label>
                                    <input
                                        type="text"
                                        value={data.documentos_obtenidos}
                                        onChange={(e) => setData('documentos_obtenidos', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Material de Trabajo</label>
                                    <input
                                        type="text"
                                        value={data.material_trabajo}
                                        onChange={(e) => setData('material_trabajo', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>
                            </div>

                            {/* ARCHIVOS PDF */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">PDF Curso</label>
                                    <input ref={cursoRef} type="file" accept="application/pdf" onChange={(e) => setData('curso_pdf', e.target.files[0])} className="mt-1 block w-full text-xs text-gray-600" />
                                    {pdfsActuales.curso && !data.curso_pdf && (
                                        <a href={pdfsActuales.curso} target="_blank" rel="noreferrer" className="text-[11px] text-[#0277bd] hover:underline">Ver PDF actual</a>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">PDF Temario</label>
                                    <input ref={temarioRef} type="file" accept="application/pdf" onChange={(e) => setData('temario_pdf', e.target.files[0])} className="mt-1 block w-full text-xs text-gray-600" />
                                    {pdfsActuales.temario && !data.temario_pdf && (
                                        <a href={pdfsActuales.temario} target="_blank" rel="noreferrer" className="text-[11px] text-[#0277bd] hover:underline">Ver PDF actual</a>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">PDF Evaluación</label>
                                    <input ref={evaluacionRef} type="file" accept="application/pdf" onChange={(e) => setData('evaluacion_pdf', e.target.files[0])} className="mt-1 block w-full text-xs text-gray-600" />
                                    {pdfsActuales.evaluacion && !data.evaluacion_pdf && (
                                        <a href={pdfsActuales.evaluacion} target="_blank" rel="noreferrer" className="text-[11px] text-[#0277bd] hover:underline">Ver PDF actual</a>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-2 pt-3 border-t border-gray-100">
                                <button type="button" onClick={cerrarModal} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200">
                                    Cancelar
                                </button>
                                <button type="submit" disabled={processing} className="flex-1 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] disabled:opacity-50">
                                    {editando ? 'Actualizar y Sincronizar' : 'Guardar y Agendar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}