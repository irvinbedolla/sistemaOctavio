import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import {
    Users,
    Plus,
    Pencil,
    Trash2,
    X,
    MapPin,
    FileText,
    Phone,
    Globe,
    ExternalLink,
    UserCheck,
    FolderOpen,
    Download,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const PAISES = [
    'México',
    'Estados Unidos',
    'Canadá',
    'Colombia',
    'España',
    'Guatemala',
    'Costa Rica',
    'Chile',
    'Perú',
    'Argentina',
    'Otro',
];

const LISTA_PRECIOS = [
    'Precio Venta (General)',
    'Precio 1',
    'Precio 2',
    'Precio 3',
    'Precio 4',
    'Precio 5',
];

const DOCUMENTOS_CONFIG = [
    { input: 'acta_constitutiva', pathKey: 'acta_constitutiva_path', label: 'ACTA CONSTITUTIVA' },
    { input: 'poder_notarial', pathKey: 'poder_notarial_path', label: 'PODER NOTARIAL' },
    { input: 'alta_hacienda', pathKey: 'alta_hacienda_path', label: 'ALTA DE HACIENDA' },
    { input: 'domicilio_fiscal', pathKey: 'domicilio_fiscal_path', label: 'DOMICILIO FISCAL' },
    { input: 'ine', pathKey: 'ine_path', label: 'INE' },
    { input: 'situacion_fiscal', pathKey: 'situacion_fiscal_path', label: 'SITUACIÓN FISCAL' },
];

const INITIAL_FORM = {
    vendedor_id: '',
    nombre: '',
    precio: '',
    rfc: '',
    nombre_comercial: '',
    linea_credito: '',
    dias_credito: '',

    calle: '',
    no_exterior: '',
    no_interior: '',
    colonia: '',
    cp: '',
    municipio: '',
    estado: '',
    pais: 'México',

    acta_constitutiva: null,
    poder_notarial: null,
    alta_hacienda: null,
    domicilio_fiscal: null,
    ine: null,
    situacion_fiscal: null,

    contacto_1_nombre: '',
    contacto_1_telefono: '',
    contacto_1_celular: '',
    contacto_1_email: '',

    contacto_2_nombre: '',
    contacto_2_telefono: '',
    contacto_2_celular: '',
    contacto_2_email: '',

    contacto_3_nombre: '',
    contacto_3_telefono: '',
    contacto_3_celular: '',
    contacto_3_email: '',

    facebook: '',
    instagram: '',
    twitter: '',
    sitio_web: '',
};

export default function Clientes({ clientes = [], empleados = [] }) {
    const [vistaFormulario, setVistaFormulario] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [clienteActual, setClienteActual] = useState(null);

    // Estado para el modal visor de documentos (guardamos el ID para mantenerlo sincronizado al borrar/subir)
    const [clienteDocsId, setClienteDocsId] = useState(null);

    const clienteDocs = useMemo(
        () => clientes.find((c) => c.id === clienteDocsId) || null,
        [clientes, clienteDocsId]
    );

    const clientesEnriquecidos = useMemo(
        () =>
            clientes.map((c) => ({
                ...c,
                vendedorNombre: c.vendedor?.nombre || 'Sin asignar',
                ciudadEstado: [c.municipio, c.estado].filter(Boolean).join(', ') || '-',
            })),
        [clientes]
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
    } = useClientPagination(
        clientesEnriquecidos,
        ['nombre', 'nombre_comercial', 'rfc', 'vendedorNombre', 'ciudadEstado', 'contacto_1_nombre'],
        15
    );

    const { data, setData, delete: destroy, reset, errors, processing } = useForm(INITIAL_FORM);

    const abrirNuevo = () => {
        setEditandoId(null);
        setClienteActual(null);
        reset();
        setVistaFormulario(true);
    };

    const abrirEditar = (cli) => {
        setClienteDocsId(null);
        setEditandoId(cli.id);
        setClienteActual(cli);

        const valores = {};
        Object.keys(INITIAL_FORM).forEach((key) => {
            if (DOCUMENTOS_CONFIG.some((d) => d.input === key)) {
                valores[key] = null;
            } else {
                valores[key] = cli[key] ?? INITIAL_FORM[key];
            }
        });
        setData(valores);
        setVistaFormulario(true);
    };

    const cerrarFormulario = () => {
        setVistaFormulario(false);
        setEditandoId(null);
        setClienteActual(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editandoId) {
            router.post(
                route('catalogos.clientes.update', editandoId),
                { _method: 'put', ...data },
                {
                    forceFormData: true,
                    onSuccess: () => cerrarFormulario(),
                }
            );
        } else {
            router.post(route('catalogos.clientes.store'), data, {
                forceFormData: true,
                onSuccess: () => cerrarFormulario(),
            });
        }
    };

    const handleEliminarDocumento = (clienteId, campoInput, labelDoc) => {
        if (!confirm(`¿Eliminar el archivo "${labelDoc}" de este cliente?`)) return;

        router.delete(route('catalogos.clientes.documento.destroy', { cliente: clienteId, campo: campoInput }), {
            preserveScroll: true,
        });
    };

    const contarDocumentos = (cli) =>
        DOCUMENTOS_CONFIG.reduce((acc, doc) => acc + (cli[doc.pathKey] ? 1 : 0), 0);

    const inputClass =
        'mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]';
    const labelClass = 'block text-xs font-bold text-slate-700 uppercase';
    const sectionHeaderClass =
        'bg-[#0277bd] text-white px-4 py-2.5 rounded-t-xl font-bold text-xs tracking-wider uppercase flex items-center justify-between';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <Users className="w-6 h-6 text-[#0277bd]" />
                        {vistaFormulario ? 'Registro de Clientes' : 'Catálogo de Clientes'}
                    </h2>

                    {!vistaFormulario ? (
                        <button
                            type="button"
                            onClick={abrirNuevo}
                            className="inline-flex items-center gap-2 bg-[#f59e0b] text-white px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-[#d97706] shadow-xs transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Nuevo Cliente
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={cerrarFormulario}
                            className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors"
                        >
                            <X className="w-4 h-4" />
                            Regresar al Listado
                        </button>
                    )}
                </div>
            }
        >
            <Head title="Clientes" />

            {vistaFormulario ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* FILA 1: DATOS DE CLIENTE + DIRECCIÓN DEL CLIENTE */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* COLUMNA IZQUIERDA: DATOS DE CLIENTE */}
                        <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                            <div className={sectionHeaderClass}>
                                <span className="flex items-center gap-2">
                                    <UserCheck className="w-4 h-4" />
                                    {editandoId ? 'Editar Datos de Cliente' : 'Datos de Cliente'}
                                </span>
                            </div>

                            <div className="p-5 bg-sky-50/40 space-y-3.5">
                                <div>
                                    <label className={labelClass}>Vendedor</label>
                                    <select
                                        value={data.vendedor_id}
                                        onChange={(e) => setData('vendedor_id', e.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="">Seleccione</option>
                                        {empleados.map((emp) => (
                                            <option key={emp.id} value={emp.id}>
                                                {emp.nombre}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.vendedor_id && (
                                        <p className="text-red-500 text-xs mt-1">{errors.vendedor_id}</p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Nombre *</label>
                                    <input
                                        type="text"
                                        placeholder="Nombre de Cliente / Razón Social"
                                        value={data.nombre}
                                        onChange={(e) => setData('nombre', e.target.value)}
                                        className={inputClass}
                                    />
                                    {errors.nombre && (
                                        <p className="text-red-500 text-xs mt-1">{errors.nombre}</p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Precio</label>
                                    <select
                                        value={data.precio}
                                        onChange={(e) => setData('precio', e.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="">Seleccione lista de precio</option>
                                        {LISTA_PRECIOS.map((p) => (
                                            <option key={p} value={p}>
                                                {p}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={labelClass}>RFC</label>
                                    <input
                                        type="text"
                                        placeholder="RFC"
                                        value={data.rfc}
                                        onChange={(e) => setData('rfc', e.target.value.toUpperCase())}
                                        maxLength={20}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Nombre Comercial</label>
                                    <input
                                        type="text"
                                        placeholder="Nombre Comercial"
                                        value={data.nombre_comercial}
                                        onChange={(e) => setData('nombre_comercial', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className={labelClass}>Línea de Crédito</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            placeholder="Línea de Crédito"
                                            value={data.linea_credito}
                                            onChange={(e) => setData('linea_credito', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Días de Crédito</label>
                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="Días de Crédito"
                                            value={data.dias_credito}
                                            onChange={(e) => setData('dias_credito', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* COLUMNA DERECHA: DIRECCIÓN DEL CLIENTE */}
                        <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                            <div className={sectionHeaderClass}>
                                <span className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4" />
                                    Dirección del Cliente
                                </span>
                            </div>

                            <div className="p-5 bg-sky-50/40 space-y-3.5">
                                <div>
                                    <label className={labelClass}>Calle</label>
                                    <input
                                        type="text"
                                        placeholder="Dirección / Calle"
                                        value={data.calle}
                                        onChange={(e) => setData('calle', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className={labelClass}>No. Ext.</label>
                                        <input
                                            type="text"
                                            placeholder="No. Exterior"
                                            value={data.no_exterior}
                                            onChange={(e) => setData('no_exterior', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>No. Int.</label>
                                        <input
                                            type="text"
                                            placeholder="No. Interior"
                                            value={data.no_interior}
                                            onChange={(e) => setData('no_interior', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="sm:col-span-2">
                                        <label className={labelClass}>Colonia</label>
                                        <input
                                            type="text"
                                            placeholder="Colonia"
                                            value={data.colonia}
                                            onChange={(e) => setData('colonia', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>C.P.</label>
                                        <input
                                            type="text"
                                            placeholder="CP"
                                            value={data.cp}
                                            onChange={(e) => setData('cp', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>Del. / Mpio.</label>
                                    <input
                                        type="text"
                                        placeholder="Delegación o Municipio"
                                        value={data.municipio}
                                        onChange={(e) => setData('municipio', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className={labelClass}>Estado</label>
                                        <input
                                            type="text"
                                            placeholder="Estado"
                                            value={data.estado}
                                            onChange={(e) => setData('estado', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>País</label>
                                        <select
                                            value={data.pais}
                                            onChange={(e) => setData('pais', e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="">Seleccione</option>
                                            {PAISES.map((pais) => (
                                                <option key={pais} value={pais}>
                                                    {pais}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* BLOQUE DOCUMENTOS */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                Documentos (PDF o Imagen)
                            </span>
                        </div>

                        <div className="p-5 bg-sky-50/40 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {DOCUMENTOS_CONFIG.map((doc) => {
                                const archivoExistente = clienteActual?.[doc.pathKey];
                                return (
                                    <div
                                        key={doc.input}
                                        className="bg-white p-3.5 rounded-lg border border-sky-100 space-y-1.5"
                                    >
                                        <div className="flex items-center justify-between">
                                            <label className={labelClass}>{doc.label}</label>
                                            {archivoExistente && (
                                                <a
                                                    href={`/storage/${archivoExistente}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0277bd] hover:underline"
                                                >
                                                    <ExternalLink className="w-3 h-3" /> Ver actual
                                                </a>
                                            )}
                                        </div>
                                        <input
                                            type="file"
                                            accept=".pdf,image/*"
                                            onChange={(e) => setData(doc.input, e.target.files[0])}
                                            className="block w-full text-xs text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-100 file:text-[#0277bd] hover:file:bg-sky-200"
                                        />
                                        {errors[doc.input] && (
                                            <p className="text-red-500 text-xs">{errors[doc.input]}</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* BLOQUE CONTACTOS DEL CLIENTE (3 FILAS) */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <Phone className="w-4 h-4" />
                                Contactos del Cliente
                            </span>
                        </div>

                        <div className="p-5 bg-sky-50/40 space-y-4">
                            {[1, 2, 3].map((num) => (
                                <div
                                    key={num}
                                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pb-3 border-b border-sky-100 last:border-b-0 last:pb-0"
                                >
                                    <div>
                                        <label className={labelClass}>Contacto {num}</label>
                                        <input
                                            type="text"
                                            placeholder="Nombre de Contacto"
                                            value={data[`contacto_${num}_nombre`]}
                                            onChange={(e) =>
                                                setData(`contacto_${num}_nombre`, e.target.value)
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Teléfono</label>
                                        <input
                                            type="text"
                                            placeholder="Teléfono"
                                            value={data[`contacto_${num}_telefono`]}
                                            onChange={(e) =>
                                                setData(`contacto_${num}_telefono`, e.target.value)
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Celular</label>
                                        <input
                                            type="text"
                                            placeholder="Celular"
                                            value={data[`contacto_${num}_celular`]}
                                            onChange={(e) =>
                                                setData(`contacto_${num}_celular`, e.target.value)
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Email</label>
                                        <input
                                            type="email"
                                            placeholder="Email"
                                            value={data[`contacto_${num}_email`]}
                                            onChange={(e) =>
                                                setData(`contacto_${num}_email`, e.target.value)
                                            }
                                            className={inputClass}
                                        />
                                        {errors[`contacto_${num}_email`] && (
                                            <p className="text-red-500 text-xs mt-1">
                                                {errors[`contacto_${num}_email`]}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* BLOQUE REDES SOCIALES / WEB */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <Globe className="w-4 h-4" />
                                Redes Sociales y Sitio Web
                            </span>
                        </div>

                        <div className="p-5 bg-sky-50/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className={labelClass}>Facebook</label>
                                <input
                                    type="text"
                                    placeholder="Usuario o URL Facebook"
                                    value={data.facebook}
                                    onChange={(e) => setData('facebook', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Instagram</label>
                                <input
                                    type="text"
                                    placeholder="@usuario o URL"
                                    value={data.instagram}
                                    onChange={(e) => setData('instagram', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>X / Twitter</label>
                                <input
                                    type="text"
                                    placeholder="@usuario o URL"
                                    value={data.twitter}
                                    onChange={(e) => setData('twitter', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Sitio Web</label>
                                <input
                                    type="text"
                                    placeholder="https://..."
                                    value={data.sitio_web}
                                    onChange={(e) => setData('sitio_web', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    {/* BOTONES DE GUARDADO */}
                    <div className="flex justify-end gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <button
                            type="button"
                            onClick={cerrarFormulario}
                            className="px-5 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                        >
                            Cancelar / Regresar
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-6 py-2.5 text-sm font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50 shadow-xs"
                        >
                            {editandoId ? 'Actualizar Cliente' : 'Guardar Cliente'}
                        </button>
                    </div>
                </form>
            ) : (
                /* ================= LISTADO PRINCIPAL DE CLIENTES ================= */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Clientes Registrados ({filtrados.length})
                        </h3>

                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar cliente, RFC, vendedor, contacto..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-xs">
                            <thead className="bg-[#0277bd] text-white">
                                <tr>
                                    <th className="px-4 py-3 text-left font-bold uppercase">Cliente</th>
                                    <th className="px-4 py-3 text-left font-bold uppercase">RFC</th>
                                    <th className="px-4 py-3 text-left font-bold uppercase">Vendedor</th>
                                    <th className="px-4 py-3 text-left font-bold uppercase">Contacto Principal</th>
                                    <th className="px-4 py-3 text-right font-bold uppercase">Crédito</th>
                                    <th className="px-4 py-3 text-center font-bold uppercase">Docs</th>
                                    <th className="px-4 py-3 text-right font-bold uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginados.length > 0 ? (
                                    paginados.map((cli) => {
                                        const totalDocs = contarDocumentos(cli);
                                        return (
                                            <tr key={cli.id} className="hover:bg-sky-50/50">
                                                <td className="px-4 py-3">
                                                    <div className="text-sm font-bold text-gray-900">
                                                        {cli.nombre}
                                                    </div>
                                                    {cli.nombre_comercial && (
                                                        <div className="text-gray-500">
                                                            {cli.nombre_comercial}
                                                        </div>
                                                    )}
                                                    <div className="text-[11px] text-gray-400">
                                                        {cli.ciudadEstado}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 font-mono text-gray-700 whitespace-nowrap">
                                                    {cli.rfc || '-'}
                                                </td>
                                                <td className="px-4 py-3 text-gray-700">
                                                    {cli.vendedorNombre}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="font-semibold text-gray-800">
                                                        {cli.contacto_1_nombre || '-'}
                                                    </div>
                                                    <div className="text-gray-500">
                                                        {cli.contacto_1_celular || cli.contacto_1_telefono || ''}
                                                    </div>
                                                    {cli.contacto_1_email && (
                                                        <div className="text-[#0277bd]">
                                                            {cli.contacto_1_email}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                                    <div className="font-bold text-gray-900">
                                                        $
                                                        {Number(cli.linea_credito || 0).toLocaleString('es-MX', {
                                                            minimumFractionDigits: 2,
                                                        })}
                                                    </div>
                                                    <div className="text-[11px] text-gray-500">
                                                        {cli.dias_credito || 0} días
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-center whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => setClienteDocsId(cli.id)}
                                                        title="Ver Expediente de Documentos"
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold transition-transform hover:scale-105 ${
                                                            totalDocs === 6
                                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                                                : totalDocs > 0
                                                                ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                                                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                                        }`}
                                                    >
                                                        <FolderOpen className="w-3.5 h-3.5" />
                                                        {totalDocs} / 6
                                                    </button>
                                                </td>
                                                <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => setClienteDocsId(cli.id)}
                                                        className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg"
                                                        title="Ver Documentos"
                                                    >
                                                        <FolderOpen className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => abrirEditar(cli)}
                                                        className="p-1.5 text-[#0277bd] hover:bg-sky-50 rounded-lg"
                                                        title="Editar Cliente"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            confirm(`¿Eliminar al cliente "${cli.nombre}"?`) &&
                                                            destroy(route('catalogos.clientes.destroy', cli.id))
                                                        }
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                        title="Eliminar Cliente"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-8 text-center text-gray-400">
                                            No hay clientes registrados todavía.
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
            )}

            {/* MODAL: EXPEDIENTE DE DOCUMENTOS DEL CLIENTE */}
            {clienteDocs && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-gray-100 max-h-[90vh] flex flex-col">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                    <FolderOpen className="w-5 h-5 text-[#0277bd]" />
                                    Documentos del Cliente
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {clienteDocs.nombre} {clienteDocs.rfc ? `• RFC: ${clienteDocs.rfc}` : ''}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setClienteDocsId(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="divide-y divide-gray-100 overflow-y-auto flex-1">
                            {DOCUMENTOS_CONFIG.map((doc) => {
                                const ruta = clienteDocs[doc.pathKey];
                                const urlArchivo = ruta ? `/storage/${ruta}` : null;

                                return (
                                    <div
                                        key={doc.input}
                                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            {ruta ? (
                                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                            ) : (
                                                <AlertCircle className="w-4 h-4 text-gray-300 shrink-0" />
                                            )}
                                            <div>
                                                <p className="text-xs font-bold text-gray-800">{doc.label}</p>
                                                <p className="text-[11px] text-gray-400">
                                                    {ruta ? 'Archivo cargado' : 'Sin archivo adjunto'}
                                                </p>
                                            </div>
                                        </div>

                                        {ruta ? (
                                            <div className="flex items-center gap-2">
                                                <a
                                                    href={urlArchivo}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0277bd] text-white rounded-lg text-xs font-semibold hover:bg-[#01579b]"
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                    Ver
                                                </a>
                                                <a
                                                    href={urlArchivo}
                                                    download
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-sky-50 text-[#0277bd] rounded-lg text-xs font-semibold hover:bg-sky-100"
                                                    title="Descargar"
                                                >
                                                    <Download className="w-3.5 h-3.5" />
                                                </a>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleEliminarDocumento(
                                                            clienteDocs.id,
                                                            doc.input,
                                                            doc.label
                                                        )
                                                    }
                                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                    title="Eliminar archivo"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => abrirEditar(clienteDocs)}
                                                className="text-xs font-semibold text-[#0277bd] hover:underline"
                                            >
                                                + Subir documento
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex items-center justify-between pt-4 mt-3 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={() => abrirEditar(clienteDocs)}
                                className="px-4 py-2 text-xs font-bold text-white bg-[#f59e0b] rounded-lg hover:bg-[#d97706]"
                            >
                                Editar / Subir Faltantes
                            </button>
                            <button
                                type="button"
                                onClick={() => setClienteDocsId(null)}
                                className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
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