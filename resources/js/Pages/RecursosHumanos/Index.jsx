import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import TabEvaluacion from './TabEvaluacion';
import TabIncentivo from './TabIncentivo';
import TabAgencia from './TabAgencia';
import {
    UserCheck,
    Plus,
    Pencil,
    Trash2,
    X,
    FileText,
    Mail,
    Send,
    Briefcase,
    ListChecks,
    Building2,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const SUBMODULOS_RH = [
    { key: 'empleados', label: 'Empleados' },
    { key: 'perfil', label: 'Perfil Empleado' },
    { key: 'evaluacion', label: 'Evaluación' },
    { key: 'incentivo', label: 'Incentivo' },
    { key: 'agencia', label: 'Agencia' },
];

const INITIAL_FORM = {
    puesto_id: '',
    vacantes: 1,
    agencia_1: '',
    agencia_2: '',
    agencia_3: '',
    funciones: Array(10).fill(''),
    escolaridad: '',
    experiencia_laboral: '',
    habilidades: '',
    conocimientos_generales: '',
    conocimientos_especificos: '',
    correo_envio: '',
};

export default function Index({
    perfiles = [],
    puestos = [],
    evaluaciones = [],
    empleados = [],
    incentivos = [],
    agencias = [],
}) {
    const [tabActiva, setTabActiva] = useState('perfil');
    const [vistaFormulario, setVistaFormulario] = useState(false);
    const [editandoId, setEditandoId] = useState(null);

    // Modal para enviar por correo
    const [modalCorreoPerfil, setModalCorreoPerfil] = useState(null);
    const [correoDestino, setCorreoDestino] = useState('');
    const [enviandoCorreo, setEnviandoCorreo] = useState(false);

    const perfilesPlanos = useMemo(
        () =>
            perfiles.map((p) => ({
                ...p,
                puestoNombre: p.puesto?.nombre || '-',
            })),
        [perfiles]
    );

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
    } = useClientPagination(perfilesPlanos, ['puestoNombre', 'escolaridad', 'correo_envio'], 15);

    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm(INITIAL_FORM);

    const manejarCambioSubmodulo = (key) => {
        if (key === 'empleados') {
            router.visit(route('catalogos.empleados.index'));
            return;
        }
        setTabActiva(key);
        setVistaFormulario(false);
    };

    const abrirNuevo = () => {
        setEditandoId(null);
        reset();
        setVistaFormulario(true);
    };

    const abrirEditar = (perfil) => {
        setEditandoId(perfil.id);
        const funcionesCompletas = Array(10)
            .fill('')
            .map((_, idx) => (perfil.funciones && perfil.funciones[idx]) || '');

        setData({
            puesto_id: perfil.puesto_id || '',
            vacantes: perfil.vacantes ?? 1,
            agencia_1: perfil.agencia_1 || '',
            agencia_2: perfil.agencia_2 || '',
            agencia_3: perfil.agencia_3 || '',
            funciones: funcionesCompletas,
            escolaridad: perfil.escolaridad || '',
            experiencia_laboral: perfil.experiencia_laboral || '',
            habilidades: perfil.habilidades || '',
            conocimientos_generales: perfil.conocimientos_generales || '',
            conocimientos_especificos: perfil.conocimientos_especificos || '',
            correo_envio: perfil.correo_envio || '',
        });
        setVistaFormulario(true);
    };

    const cerrarFormulario = () => {
        setVistaFormulario(false);
        setEditandoId(null);
        reset();
    };

    const actualizarFuncion = (index, valor) => {
        const copia = [...data.funciones];
        copia[index] = valor;
        setData('funciones', copia);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            put(route('rh.perfiles.update', editandoId), {
                onSuccess: () => cerrarFormulario(),
            });
        } else {
            post(route('rh.perfiles.store'), {
                onSuccess: () => cerrarFormulario(),
            });
        }
    };

    const abrirModalCorreo = (perfil) => {
        setModalCorreoPerfil(perfil);
        setCorreoDestino(perfil.correo_envio || '');
    };

    const handleEnviarCorreo = (e) => {
        e.preventDefault();
        if (!modalCorreoPerfil || !correoDestino) return;

        setEnviandoCorreo(true);
        router.post(
            route('rh.perfiles.correo', modalCorreoPerfil.id),
            { correo_destino: correoDestino },
            {
                preserveScroll: true,
                onFinish: () => setEnviandoCorreo(false),
                onSuccess: () => {
                    setModalCorreoPerfil(null);
                    setCorreoDestino('');
                },
            }
        );
    };

    const inputClass =
        'mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]';
    const labelClass = 'block text-xs font-bold text-slate-700 uppercase';
    const sectionHeaderClass =
        'bg-[#0277bd] text-white px-4 py-2.5 rounded-t-xl font-bold text-xs tracking-wider uppercase flex items-center gap-2';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <UserCheck className="w-6 h-6 text-[#0277bd]" />
                        Recursos Humanos
                    </h2>

                    {tabActiva === 'perfil' &&
                        (!vistaFormulario ? (
                            <button
                                onClick={abrirNuevo}
                                className="inline-flex items-center gap-2 bg-[#f59e0b] text-white px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-[#d97706] shadow-xs transition-colors"
                            >
                                <Plus className="w-4 h-4" />
                                Agregar Perfil / Vacante
                            </button>
                        ) : (
                            <button
                                onClick={cerrarFormulario}
                                className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors"
                            >
                                <X className="w-4 h-4" />
                                Regresar al Listado
                            </button>
                        ))
                    }
                </div>
            }
        >
            <Head title="Recursos Humanos" />

            {/* BARRA SUPERIOR DE SUBMÓDULOS RH */}
            <div className="bg-white p-3 rounded-xl border border-sky-200 shadow-sm mb-6 flex flex-wrap gap-2">
                {SUBMODULOS_RH.map((sub) => (
                    <button
                        key={sub.key}
                        type="button"
                        onClick={() => manejarCambioSubmodulo(sub.key)}
                        className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-colors ${
                            tabActiva === sub.key
                                ? 'bg-[#f59e0b] text-white shadow-xs'
                                : 'bg-[#0277bd] text-white hover:bg-[#01579b]'
                        }`}
                    >
                        {sub.label}
                    </button>
                ))}
            </div>

            {/* ================= SUBMÓDULO: PERFIL EMPLEADO ================= */}
            {tabActiva === 'perfil' ? (
                vistaFormulario ? (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* FILA SUPERIOR: PERFIL EMPLEADOS (PUESTO/VACANTES) + AGENCIAS */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Puesto y Vacantes */}
                            <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                                <div className={sectionHeaderClass}>
                                    <Briefcase className="w-4 h-4" /> Perfil Empleados / Vacantes
                                </div>

                                <div className="p-5 bg-sky-50/40 space-y-4">
                                    <div>
                                        <label className={labelClass}>Puesto *</label>
                                        <select
                                            value={data.puesto_id}
                                            onChange={(e) => setData('puesto_id', e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="">Seleccione un puesto</option>
                                            {puestos.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.nombre}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.puesto_id && (
                                            <p className="text-red-500 text-xs mt-1">{errors.puesto_id}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className={labelClass}>Vacantes *</label>
                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="Número de vacantes"
                                            value={data.vacantes}
                                            onChange={(e) => setData('vacantes', e.target.value)}
                                            className={inputClass}
                                        />
                                        {errors.vacantes && (
                                            <p className="text-red-500 text-xs mt-1">{errors.vacantes}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Agencias 1, 2 y 3 */}
                            <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                                <div className={sectionHeaderClass}>
                                    <Building2 className="w-4 h-4" /> Agencias (Reclutamiento / Freelance)
                                </div>

                                <div className="p-5 bg-sky-50/40 space-y-3">
                                {[1, 2, 3].map((num) => (
                                        <div key={num}>
                                            <label className={labelClass}>Agencia {num}</label>
                                            <select
                                                value={data[`agencia_${num}`]}
                                                onChange={(e) => setData(`agencia_${num}`, e.target.value)}
                                                className={inputClass}
                                            >
                                                <option value="">Seleccione una agencia</option>
                                                {agencias.map((ag) => (
                                                    <option key={ag.id} value={ag.razon_social}>
                                                        {ag.razon_social}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* FUNCIONES DE EMPLEADO (#1 A #10) */}
                        <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                            <div className={sectionHeaderClass}>
                                <ListChecks className="w-4 h-4" /> Funciones de Empleado (#1 al #10)
                            </div>

                            <div className="p-5 bg-sky-50/40 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                {data.funciones.map((func, idx) => (
                                    <div key={idx}>
                                        <label className={labelClass}>Función #{idx + 1}</label>
                                        <input
                                            type="text"
                                            placeholder={`Función #${idx + 1}`}
                                            value={func}
                                            onChange={(e) => actualizarFuncion(idx, e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* BLOQUE PERFIL Y CORREO DE ENVÍO */}
                        <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                            <div className={sectionHeaderClass}>
                                <UserCheck className="w-4 h-4" /> Requisitos del Perfil y Correo de Envío
                            </div>

                            <div className="p-5 bg-sky-50/40 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Escolaridad</label>
                                    <input
                                        type="text"
                                        placeholder="Escolaridad"
                                        value={data.escolaridad}
                                        onChange={(e) => setData('escolaridad', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Experiencia Laboral</label>
                                    <input
                                        type="text"
                                        placeholder="Experiencia Laboral"
                                        value={data.experiencia_laboral}
                                        onChange={(e) => setData('experiencia_laboral', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Habilidades</label>
                                    <input
                                        type="text"
                                        placeholder="Habilidades"
                                        value={data.habilidades}
                                        onChange={(e) => setData('habilidades', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Conocimientos Generales</label>
                                    <input
                                        type="text"
                                        placeholder="Conocimientos Generales"
                                        value={data.conocimientos_generales}
                                        onChange={(e) => setData('conocimientos_generales', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Conocimientos Específicos</label>
                                    <input
                                        type="text"
                                        placeholder="Conocimientos Específicos"
                                        value={data.conocimientos_especificos}
                                        onChange={(e) =>
                                            setData('conocimientos_especificos', e.target.value)
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Correo Enviar Perfil</label>
                                    <input
                                        type="email"
                                        placeholder="Correo para enviar perfil (ej: agencia@correo.com)"
                                        value={data.correo_envio}
                                        onChange={(e) => setData('correo_envio', e.target.value)}
                                        className={inputClass}
                                    />
                                    {errors.correo_envio && (
                                        <p className="text-red-500 text-xs mt-1">{errors.correo_envio}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* BOTONES GUARDAR / REGRESAR */}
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
                                {editandoId ? 'Actualizar Perfil' : 'Guardar Perfil'}
                            </button>
                        </div>
                    </form>
                ) : (
                    /* ================= LISTADO DE PERFIL EMPLEADO (CON PDF Y CORREO) ================= */
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">
                                Perfiles de Empleado / Vacantes ({filtrados.length})
                            </h3>

                            <TableToolbar
                                busqueda={busqueda}
                                setBusqueda={setBusqueda}
                                porPagina={porPagina}
                                setPorPagina={setPorPagina}
                                placeholder="Buscar puesto, escolaridad o correo..."
                            />
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-[#0277bd] text-white">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold uppercase">Puesto</th>
                                        <th className="px-4 py-3 text-center text-xs font-bold uppercase">Vacantes</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold uppercase">Escolaridad / Perfil</th>
                                        <th className="px-4 py-3 text-center text-xs font-bold uppercase">PDF</th>
                                        <th className="px-4 py-3 text-center text-xs font-bold uppercase">Correo</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold uppercase">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {paginados.length > 0 ? (
                                        paginados.map((perfil) => (
                                            <tr key={perfil.id} className="hover:bg-sky-50/50">
                                                <td className="px-4 py-3">
                                                    <div className="text-sm font-bold text-[#0277bd]">
                                                        {perfil.puestoNombre}
                                                    </div>
                                                    {perfil.correo_envio && (
                                                        <div className="text-xs text-gray-400">
                                                            Destino: {perfil.correo_envio}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-center whitespace-nowrap">
                                                    <span
                                                        className={`px-3 py-1 text-xs font-bold rounded-full ${
                                                            Number(perfil.vacantes) > 0
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : 'bg-gray-100 text-gray-600'
                                                        }`}
                                                    >
                                                        {perfil.vacantes}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-xs text-gray-600">
                                                    <div className="font-semibold text-gray-800">
                                                        {perfil.escolaridad || '-'}
                                                    </div>
                                                    <div className="text-gray-400 truncate max-w-xs">
                                                        {perfil.experiencia_laboral || ''}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-center whitespace-nowrap">
                                                    <a
                                                        href={route('rh.perfiles.pdf', perfil.id)}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0277bd] bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors"
                                                    >
                                                        <FileText className="w-3.5 h-3.5" /> PDF
                                                    </a>
                                                </td>
                                                <td className="px-4 py-3 text-center whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => abrirModalCorreo(perfil)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors"
                                                    >
                                                        <Mail className="w-3.5 h-3.5" /> ENVIAR
                                                    </button>
                                                </td>
                                                <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                                                    <button
                                                        onClick={() => abrirEditar(perfil)}
                                                        className="p-1.5 text-[#0277bd] hover:bg-sky-50 rounded-lg"
                                                        title="Editar"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            confirm(
                                                                `¿Eliminar el perfil "${perfil.puestoNombre}"?`
                                                            ) && destroy(route('rh.perfiles.destroy', perfil.id))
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
                                                No hay perfiles de vacante registrados aún.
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
                )
                ) : tabActiva === 'evaluacion' ? (
                    <TabEvaluacion evaluaciones={evaluaciones} empleados={empleados} />
                ) : tabActiva === 'incentivo' ? (
                    <TabIncentivo incentivos={incentivos} empleados={empleados} />
                ) : tabActiva === 'agencia' ? (
                    <TabAgencia agencias={agencias} />
                ) : (
                    <div className="bg-white p-8 rounded-xl border border-sky-200 text-center text-sm text-gray-500">
                        Submódulo <strong className="text-[#0277bd] uppercase">{tabActiva}</strong> listo para configurar en el siguiente paso.
                    </div>
                )}                           

            {/* MODAL RÁPIDO PARA ENVIAR PERFIL PDF POR CORREO */}
            {modalCorreoPerfil && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
                            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                <Mail className="w-5 h-5 text-[#0277bd]" />
                                Enviar Perfil por Correo
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalCorreoPerfil(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleEnviarCorreo} className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-500 mb-2">
                                    Se adjuntará automáticamente el PDF del puesto:{' '}
                                    <strong className="text-gray-800">
                                        {modalCorreoPerfil.puestoNombre}
                                    </strong>
                                </p>
                                <label className={labelClass}>Correo Destinatario *</label>
                                <input
                                    type="email"
                                    required
                                    placeholder="agencia@ejemplo.com"
                                    value={correoDestino}
                                    onChange={(e) => setCorreoDestino(e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalCorreoPerfil(null)}
                                    className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={enviandoCorreo}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50"
                                >
                                    <Send className="w-3.5 h-3.5" />
                                    {enviandoCorreo ? 'Enviando...' : 'Enviar PDF'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}