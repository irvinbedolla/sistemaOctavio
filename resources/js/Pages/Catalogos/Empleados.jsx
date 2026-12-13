import React, { useState, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { MEXICO_ESTADOS_MUNICIPIOS } from '@/Data/mexicoGeo';
import { Head, useForm, router } from '@inertiajs/react';
import {
    IdCard,
    Plus,
    Pencil,
    Trash2,
    Search,
    FileText,
    X,
    HeartPulse,
    FolderOpen,
    UserPlus,
    ExternalLink,
    Phone,
    Cake,
    Calendar,
    CheckCircle2,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';

const TIPOS_SANGRE = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const ESTADOS_CIVILES = ['Soltero(a)', 'Casado(a)', 'Unión Libre', 'Divorciado(a)', 'Viudo(a)'];
const PUESTOS_SUGERIDOS = [
    'Director General',
    'Gerente Administrativo',
    'Recursos Humanos',
    'Contador',
    'Ejecutivo de Ventas / Rentas',
    'Ingeniero de Audio',
    'Ingeniero de Video / LED',
    'Ingeniero de Iluminación',
    'Técnico General',
    'Almacenista',
    'Chofer / Logística',
    'Mantenimiento',
    'Diseño Gráfico',
    'Intendencia',
];
const ESTADOS_MEXICO = Object.keys(MEXICO_ESTADOS_MUNICIPIOS);

const DOCUMENTOS_CONFIG = [
    { key: 'licencia', pathKey: 'licencia_path', label: 'Licencia de Conducir' },
    { key: 'comp_domicilio', pathKey: 'comp_domicilio_path', label: 'Comprobante de Domicilio' },
    { key: 'comp_estudios', pathKey: 'comp_estudios_path', label: 'Comprobante de Estudios' },
    { key: 'ine', pathKey: 'ine_path', label: 'INE / Identificación Oficial' },
    { key: 'pasaporte', pathKey: 'pasaporte_path', label: 'Pasaporte' },
    { key: 'visa', pathKey: 'visa_path', label: 'Visa' },
];

export default function Empleados({ empleados = [], puestos = [] }) {
    const [vistaFormulario, setVistaFormulario] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [empleadoActual, setEmpleadoActual] = useState(null);
    const [empleadoDocumentosModal, setEmpleadoDocumentosModal] = useState(null);
    const [busqueda, setBusqueda] = useState('');
    const [paginaActual, setPaginaActual] = useState(1);
    const [porPagina, setPorPagina] = useState(15);

    const { data, setData, post, delete: destroy, reset, errors, processing } = useForm({
        fecha_ingreso: '',
        nombre: '',
        fecha_nacimiento: '',
        direccion: '',
        colonia: '',
        municipio: '',
        estado: 'Michoacán',
        codigo_postal: '',
        tipo_sangre: '',
        enfermedad_cronica: '',
        estado_civil: '',
        puesto: '',
        sueldo: '',
        telefono_celular: '',
        telefono_casa: '',
        email: '',
        rfc: '',
        no_imss: '',
        curp: '',
        no_cartilla: '',
        no_licencia: '',
        licencia: null,
        comp_domicilio: null,
        comp_estudios: null,
        ine: null,
        pasaporte: null,
        visa: null,
        contacto_emergencia: '',
        parentesco: '',
        telefono_emergencia: '',
        domicilio_contacto: '',
        nombre_conyuge: '',
        hijos: ['', ''],
    });

    // Reiniciar a página 1 cuando cambia el filtro de búsqueda
    useEffect(() => {
        setPaginaActual(1);
    }, [busqueda, porPagina]);

    const abrirNuevo = () => {
        setEditandoId(null);
        setEmpleadoActual(null);
        reset();
        setData('hijos', ['', '']);
        setVistaFormulario(true);
    };

    const abrirEditar = (emp) => {
        setEditandoId(emp.id);
        setEmpleadoActual(emp);
        const hijosExistentes = Array.isArray(emp.hijos) && emp.hijos.length > 0 ? emp.hijos : ['', ''];
        setData({
            fecha_ingreso: emp.fecha_ingreso || '',
            nombre: emp.nombre || '',
            fecha_nacimiento: emp.fecha_nacimiento || '',
            direccion: emp.direccion || '',
            colonia: emp.colonia || '',
            municipio: emp.municipio || '',
            estado: emp.estado || '',
            codigo_postal: emp.codigo_postal || '',
            tipo_sangre: emp.tipo_sangre || '',
            enfermedad_cronica: emp.enfermedad_cronica || '',
            estado_civil: emp.estado_civil || '',
            puesto: emp.puesto || '',
            sueldo: emp.sueldo || '',
            telefono_celular: emp.telefono_celular || '',
            telefono_casa: emp.telefono_casa || '',
            email: emp.email || '',
            rfc: emp.rfc || '',
            no_imss: emp.no_imss || '',
            curp: emp.curp || '',
            no_cartilla: emp.no_cartilla || '',
            no_licencia: emp.no_licencia || '',
            licencia: null,
            comp_domicilio: null,
            comp_estudios: null,
            ine: null,
            pasaporte: null,
            visa: null,
            contacto_emergencia: emp.contacto_emergencia || '',
            parentesco: emp.parentesco || '',
            telefono_emergencia: emp.telefono_emergencia || '',
            domicilio_contacto: emp.domicilio_contacto || '',
            nombre_conyuge: emp.nombre_conyuge || '',
            hijos: hijosExistentes,
        });
        setVistaFormulario(true);
    };

    const cerrarFormulario = () => {
        setVistaFormulario(false);
        setEditandoId(null);
        setEmpleadoActual(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            router.post(
                route('catalogos.empleados.update', editandoId),
                { _method: 'put', ...data },
                {
                    forceFormData: true,
                    onSuccess: () => cerrarFormulario(),
                }
            );
        } else {
            post(route('catalogos.empleados.store'), {
                forceFormData: true,
                onSuccess: () => cerrarFormulario(),
            });
        }
    };

    const actualizarHijo = (index, valor) => {
        const copia = [...data.hijos];
        copia[index] = valor;
        setData('hijos', copia);
    };

    const agregarCampoHijo = () => {
        setData('hijos', [...data.hijos, '']);
    };

    const contarDocumentosCargados = (emp) => {
        return DOCUMENTOS_CONFIG.filter((doc) => Boolean(emp[doc.pathKey])).length;
    };

    const listaPuestos = puestos.length > 0 ? puestos.map((p) => p.nombre) : PUESTOS_SUGERIDOS;
    const municipiosDisponibles = MEXICO_ESTADOS_MUNICIPIOS[data.estado] || [];

    const empleadosFiltrados = empleados.filter(
        (e) =>
            e.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
            (e.puesto || '').toLowerCase().includes(busqueda.toLowerCase()) ||
            (e.no_imss || '').toLowerCase().includes(busqueda.toLowerCase()) ||
            (e.telefono_celular || '').includes(busqueda)
    );

    const totalPaginas = Math.max(1, Math.ceil(empleadosFiltrados.length / porPagina));
    const indiceInicio = (paginaActual - 1) * porPagina;
    const empleadosPaginados = empleadosFiltrados.slice(indiceInicio, indiceInicio + porPagina);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <IdCard className="w-6 h-6 text-[#0277bd]" />
                        Catálogo de Empleados
                    </h2>

                    {!vistaFormulario ? (
                        <button
                            onClick={abrirNuevo}
                            className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#01579b] shadow-xs"
                        >
                            <Plus className="w-4 h-4" />
                            Registrar Empleado
                        </button>
                    ) : (
                        <button
                            onClick={cerrarFormulario}
                            className="inline-flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-200"
                        >
                            <X className="w-4 h-4" />
                            Volver al Listado
                        </button>
                    )}
                </div>
            }
        >
            <Head title="Empleados" />

            {vistaFormulario ? (
                /* ================= FORMULARIO DE REGISTRO / EDICIÓN ================= */
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* COLUMNA IZQUIERDA: REGISTRO DE EMPLEADO */}
                        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
                            <h3 className="text-lg font-bold text-gray-800 pb-3 border-b border-gray-100 flex items-center gap-2">
                                <IdCard className="w-5 h-5 text-[#0277bd]" />
                                {editandoId ? 'Editar Datos del Empleado' : 'Registro de Empleado'}
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Fecha de Ingreso *</label>
                                    <input
                                        type="date"
                                        value={data.fecha_ingreso}
                                        onChange={(e) => setData('fecha_ingreso', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                    {errors.fecha_ingreso && <p className="text-red-500 text-xs mt-1">{errors.fecha_ingreso}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Fecha de Nacimiento</label>
                                    <input
                                        type="date"
                                        value={data.fecha_nacimiento}
                                        onChange={(e) => setData('fecha_nacimiento', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase">Nombre Completo *</label>
                                <input
                                    type="text"
                                    placeholder="Nombre completo del empleado"
                                    value={data.nombre}
                                    onChange={(e) => setData('nombre', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                                {errors.nombre && <p className="text-red-500 text-xs mt-1">{errors.nombre}</p>}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Dirección</label>
                                    <input
                                        type="text"
                                        placeholder="Calle y número"
                                        value={data.direccion}
                                        onChange={(e) => setData('direccion', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Colonia</label>
                                    <input
                                        type="text"
                                        placeholder="Colonia"
                                        value={data.colonia}
                                        onChange={(e) => setData('colonia', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Estado</label>
                                    <select
                                        value={data.estado}
                                        onChange={(e) => {
                                            setData((prev) => ({
                                                ...prev,
                                                estado: e.target.value,
                                                municipio: '',
                                            }));
                                        }}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    >
                                        <option value="">Seleccione</option>
                                        {ESTADOS_MEXICO.map((est) => (
                                            <option key={est} value={est}>{est}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Del. / Mpio.</label>
                                    <input
                                        list="lista-municipios"
                                        placeholder="Selecciona o escribe"
                                        value={data.municipio}
                                        onChange={(e) => setData('municipio', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                    <datalist id="lista-municipios">
                                        {municipiosDisponibles.map((mun) => (
                                            <option key={mun} value={mun} />
                                        ))}
                                    </datalist>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Código Postal</label>
                                    <input
                                        type="text"
                                        maxLength={5}
                                        placeholder="C.P."
                                        value={data.codigo_postal}
                                        onChange={(e) => setData('codigo_postal', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Tipo de Sangre</label>
                                    <select
                                        value={data.tipo_sangre}
                                        onChange={(e) => setData('tipo_sangre', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    >
                                        <option value="">Seleccione</option>
                                        {TIPOS_SANGRE.map((ts) => (
                                            <option key={ts} value={ts}>{ts}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Estado Civil</label>
                                    <select
                                        value={data.estado_civil}
                                        onChange={(e) => setData('estado_civil', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    >
                                        <option value="">Seleccione</option>
                                        {ESTADOS_CIVILES.map((ec) => (
                                            <option key={ec} value={ec}>{ec}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Enfermedad / Crónica</label>
                                    <input
                                        type="text"
                                        placeholder="Ninguna / Especificar"
                                        value={data.enfermedad_cronica}
                                        onChange={(e) => setData('enfermedad_cronica', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Puesto *</label>
                                    <select
                                        value={data.puesto}
                                        onChange={(e) => setData('puesto', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    >
                                        <option value="">Seleccione un puesto</option>
                                        {listaPuestos.map((p) => (
                                            <option key={p} value={p}>{p}</option>
                                        ))}
                                    </select>
                                    {errors.puesto && <p className="text-red-500 text-xs mt-1">{errors.puesto}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Sueldo ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="0.00"
                                        value={data.sueldo}
                                        onChange={(e) => setData('sueldo', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Teléfono Celular</label>
                                    <input
                                        type="text"
                                        placeholder="10 dígitos"
                                        value={data.telefono_celular}
                                        onChange={(e) => setData('telefono_celular', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Teléfono de Casa</label>
                                    <input
                                        type="text"
                                        placeholder="Opcional"
                                        value={data.telefono_casa}
                                        onChange={(e) => setData('telefono_casa', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Email</label>
                                    <input
                                        type="email"
                                        placeholder="correo@ejemplo.com"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                                </div>
                            </div>
                        </div>

                        {/* COLUMNA DERECHA: DOCUMENTOS Y CONTACTO DE EMERGENCIA */}
                        <div className="space-y-6">
                            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
                                <h3 className="text-lg font-bold text-gray-800 pb-3 border-b border-gray-100 flex items-center gap-2">
                                    <FolderOpen className="w-5 h-5 text-[#0277bd]" />
                                    Documentos Oficiales
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 uppercase">RFC</label>
                                        <input
                                            type="text"
                                            maxLength={13}
                                            placeholder="RFC"
                                            value={data.rfc}
                                            onChange={(e) => setData('rfc', e.target.value.toUpperCase())}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm font-mono uppercase focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                        {errors.rfc && <p className="text-red-500 text-xs mt-1">{errors.rfc}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 uppercase">CURP</label>
                                        <input
                                            type="text"
                                            maxLength={18}
                                            placeholder="CURP"
                                            value={data.curp}
                                            onChange={(e) => setData('curp', e.target.value.toUpperCase())}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm font-mono uppercase focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                        {errors.curp && <p className="text-red-500 text-xs mt-1">{errors.curp}</p>}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 uppercase">No. IMSS</label>
                                        <input
                                            type="text"
                                            placeholder="No. IMSS"
                                            value={data.no_imss}
                                            onChange={(e) => setData('no_imss', e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 uppercase">No. Cartilla</label>
                                        <input
                                            type="text"
                                            placeholder="No. de Cartilla"
                                            value={data.no_cartilla}
                                            onChange={(e) => setData('no_cartilla', e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 uppercase">No. Licencia</label>
                                        <input
                                            type="text"
                                            placeholder="No. de Licencia"
                                            value={data.no_licencia}
                                            onChange={(e) => setData('no_licencia', e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                    </div>
                                </div>

                                {/* Archivos Adjuntos */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                                    {DOCUMENTOS_CONFIG.map((doc) => {
                                        const archivoGuardado = empleadoActual?.[doc.pathKey];
                                        return (
                                            <div key={doc.key} className="p-2.5 rounded-lg bg-gray-50 border border-gray-200/70">
                                                <div className="flex items-center justify-between mb-1">
                                                    <label className="text-xs font-bold text-gray-700 uppercase">
                                                        {doc.label}
                                                    </label>
                                                    {archivoGuardado && (
                                                        <a
                                                            href={`/storage/${archivoGuardado}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="text-[11px] text-[#0277bd] font-semibold hover:underline inline-flex items-center gap-0.5"
                                                        >
                                                            <FileText className="w-3 h-3" /> Ver actual
                                                        </a>
                                                    )}
                                                </div>
                                                <input
                                                    type="file"
                                                    accept=".pdf,.jpg,.jpeg,.png"
                                                    onChange={(e) => setData(doc.key, e.target.files[0])}
                                                    className="block w-full text-[11px] text-gray-600 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-[11px] file:font-semibold file:bg-sky-100 file:text-[#0277bd] hover:file:bg-sky-200"
                                                />
                                                {errors[doc.key] && (
                                                    <p className="text-red-500 text-[11px] mt-1">{errors[doc.key]}</p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* BLOQUE CONTACTO DE EMERGENCIA Y FAMILIA */}
                            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
                                <h3 className="text-lg font-bold text-gray-800 pb-3 border-b border-gray-100 flex items-center gap-2">
                                    <HeartPulse className="w-5 h-5 text-red-600" />
                                    Contacto de Emergencia y Familia
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 uppercase">Contacto de Emergencia</label>
                                        <input
                                            type="text"
                                            placeholder="Nombre completo"
                                            value={data.contacto_emergencia}
                                            onChange={(e) => setData('contacto_emergencia', e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 uppercase">Parentesco</label>
                                        <input
                                            type="text"
                                            placeholder="Ej: Esposa, Madre, Hermano"
                                            value={data.parentesco}
                                            onChange={(e) => setData('parentesco', e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 uppercase">Teléfono de Emergencia</label>
                                        <input
                                            type="text"
                                            placeholder="Teléfono de Emergencia"
                                            value={data.telefono_emergencia}
                                            onChange={(e) => setData('telefono_emergencia', e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 uppercase">Domicilio de Contacto</label>
                                        <input
                                            type="text"
                                            placeholder="Domicilio de Contacto"
                                            value={data.domicilio_contacto}
                                            onChange={(e) => setData('domicilio_contacto', e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase">Nombre de Cónyuge</label>
                                    <input
                                        type="text"
                                        placeholder="Nombre de Cónyuge"
                                        value={data.nombre_conyuge}
                                        onChange={(e) => setData('nombre_conyuge', e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>

                                {/* Hijos Dinámicos */}
                                <div className="space-y-2 pt-1">
                                    <div className="flex items-center justify-between">
                                        <label className="block text-xs font-bold text-gray-700 uppercase">
                                            Nombre Hijo/a(s)
                                        </label>
                                        <button
                                            type="button"
                                            onClick={agregarCampoHijo}
                                            className="text-xs text-[#0277bd] hover:underline font-semibold inline-flex items-center gap-1"
                                        >
                                            <UserPlus className="w-3.5 h-3.5" /> Agregar otro hijo/a
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {data.hijos.map((hijo, idx) => (
                                            <input
                                                key={idx}
                                                type="text"
                                                placeholder={`Hijo/a ${idx + 1}`}
                                                value={hijo}
                                                onChange={(e) => actualizarHijo(idx, e.target.value)}
                                                className="block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* BOTONES DE GUARDADO */}
                    <div className="flex justify-end gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <button
                            type="button"
                            onClick={cerrarFormulario}
                            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50"
                        >
                            {editandoId ? 'Actualizar Empleado' : 'Guardar Empleado'}
                        </button>
                    </div>
                </form>
            ) : (
                /* ================= TABLA PRINCIPAL DE EMPLEADOS ================= */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Plantilla de Empleados ({empleadosFiltrados.length})
                        </h3>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                            <select
                                value={porPagina}
                                onChange={(e) => setPorPagina(Number(e.target.value))}
                                className="text-xs rounded-lg border-gray-300 text-gray-600 focus:border-[#0277bd] focus:ring-[#0277bd]"
                            >
                                <option value={10}>10 por pág.</option>
                                <option value={15}>15 por pág.</option>
                                <option value={30}>30 por pág.</option>
                                <option value={50}>50 por pág.</option>
                            </select>

                            <div className="relative w-full sm:w-72">
                                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Buscar nombre, IMSS, celular o puesto..."
                                    value={busqueda}
                                    onChange={(e) => setBusqueda(e.target.value)}
                                    className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border-gray-300 focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Nombre</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">No. IMSS</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Celular</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Ingreso / Cumpleaños</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Puesto</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Documentos</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {empleadosPaginados.length > 0 ? (
                                    empleadosPaginados.map((emp) => {
                                        const totalDocs = contarDocumentosCargados(emp);
                                        return (
                                            <tr key={emp.id} className="hover:bg-gray-50">
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="text-sm font-bold text-gray-900">{emp.nombre}</div>
                                                    {emp.email && (
                                                        <div className="text-xs text-gray-400">{emp.email}</div>
                                                    )}
                                                </td>

                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <span className="text-xs font-mono font-semibold text-gray-700 bg-gray-100 px-2 py-1 rounded">
                                                        {emp.no_imss || 'Sin registro'}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                    {emp.telefono_celular ? (
                                                        <span className="inline-flex items-center gap-1.5 font-medium">
                                                            <Phone className="w-3.5 h-3.5 text-gray-400" />
                                                            {emp.telefono_celular}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">-</span>
                                                    )}
                                                </td>

                                                <td className="px-4 py-3 whitespace-nowrap text-xs">
                                                    <div className="flex items-center gap-1.5 text-gray-700 font-medium">
                                                        <Calendar className="w-3.5 h-3.5 text-[#0277bd]" />
                                                        <span>Ingreso: {emp.fecha_ingreso || '-'}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-gray-500 mt-1">
                                                        <Cake className="w-3.5 h-3.5 text-pink-500" />
                                                        <span>Cumpleaños: {emp.fecha_nacimiento || '-'}</span>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-sky-50 text-[#0277bd]">
                                                        {emp.puesto}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-3 text-center whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => setEmpleadoDocumentosModal(emp)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-50 text-[#0277bd] hover:bg-sky-100 border border-sky-200/60 transition-colors"
                                                    >
                                                        <FolderOpen className="w-3.5 h-3.5" />
                                                        Ver Docs ({totalDocs}/{DOCUMENTOS_CONFIG.length})
                                                    </button>
                                                </td>

                                                <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                                                    <button
                                                        onClick={() => abrirEditar(emp)}
                                                        className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                        title="Editar Expediente"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            confirm(`¿Eliminar el expediente de "${emp.nombre}"?`) &&
                                                            destroy(route('catalogos.empleados.destroy', emp.id))
                                                        }
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                        title="Eliminar"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-8 text-center text-sm text-gray-400">
                                            No hay empleados registrados aún.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* CONTROLES DE PAGINACIÓN */}
                    {empleadosFiltrados.length > 0 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-3 border-t border-gray-100 text-xs text-gray-600">
                            <div>
                                Mostrando <span className="font-bold text-gray-900">{indiceInicio + 1}</span> a{' '}
                                <span className="font-bold text-gray-900">
                                    {Math.min(indiceInicio + porPagina, empleadosFiltrados.length)}
                                </span>{' '}
                                de <span className="font-bold text-gray-900">{empleadosFiltrados.length}</span> registros
                            </div>

                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                                    disabled={paginaActual === 1}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white font-semibold hover:bg-gray-50 disabled:opacity-40"
                                >
                                    <ChevronLeft className="w-3.5 h-3.5" /> Anterior
                                </button>
                                <span className="px-3 py-1.5 font-semibold text-gray-700">
                                    Página {paginaActual} de {totalPaginas}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setPaginaActual((p) => Math.min(totalPaginas, p + 1))}
                                    disabled={paginaActual === totalPaginas}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white font-semibold hover:bg-gray-50 disabled:opacity-40"
                                >
                                    Siguiente <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ================= MODAL DE EXPEDIENTE DIGITAL (DOCUMENTOS) ================= */}
            {empleadoDocumentosModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-gray-100 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-200">
                            <div>
                                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                    <FolderOpen className="w-5 h-5 text-[#0277bd]" />
                                    Expediente Digital
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {empleadoDocumentosModal.nombre} — {empleadoDocumentosModal.puesto}
                                </p>
                            </div>
                            <button
                                onClick={() => setEmpleadoDocumentosModal(null)}
                                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-2.5">
                            {DOCUMENTOS_CONFIG.map((doc) => {
                                const ruta = empleadoDocumentosModal[doc.pathKey];
                                return (
                                    <div
                                        key={doc.key}
                                        className="flex items-center justify-between p-3 rounded-xl border border-gray-200/80 bg-white hover:bg-gray-50/70"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            {ruta ? (
                                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                            ) : (
                                                <AlertCircle className="w-4 h-4 text-gray-300 shrink-0" />
                                            )}
                                            <span className="text-sm font-semibold text-gray-800">
                                                {doc.label}
                                            </span>
                                        </div>

                                        {ruta ? (
                                            <a
                                                href={`/storage/${ruta}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0277bd] hover:bg-[#01579b] rounded-lg transition-colors"
                                            >
                                                <FileText className="w-3.5 h-3.5" />
                                                Abrir Archivo
                                                <ExternalLink className="w-3 h-3" />
                                            </a>
                                        ) : (
                                            <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2.5 py-1 rounded-md">
                                                Sin subir
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
                            <button
                                type="button"
                                onClick={() => {
                                    const emp = empleadoDocumentosModal;
                                    setEmpleadoDocumentosModal(null);
                                    abrirEditar(emp);
                                }}
                                className="text-xs font-semibold text-[#0277bd] hover:underline"
                            >
                                Editar expediente / Subir faltantes
                            </button>
                            <button
                                type="button"
                                onClick={() => setEmpleadoDocumentosModal(null)}
                                className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-200/80 hover:bg-gray-300 rounded-lg"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}