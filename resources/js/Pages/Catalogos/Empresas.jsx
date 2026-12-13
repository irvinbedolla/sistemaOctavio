import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { MEXICO_ESTADOS_MUNICIPIOS } from '@/Data/mexicoGeo';
import { Head, useForm, router } from '@inertiajs/react';
import {
    Building2,
    Plus,
    Pencil,
    Trash2,
    X,
    FileText,
    MapPin,
    Percent,
    Scale,
    Users,
    Briefcase,
    Copy,
    Image as ImageIcon,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const ESTADOS_MEXICO = Object.keys(MEXICO_ESTADOS_MUNICIPIOS);
const PAISES = ['México', 'Estados Unidos', 'Canadá', 'Otro'];

const REGIMENES_FISCALES = [
    '601 - General de Ley Personas Morales',
    '603 - Personas Morales con Fines no Lucrativos',
    '612 - Personas Físicas con Actividades Empresariales y Profesionales',
    '621 - Incorporación Fiscal',
    '626 - Régimen Simplificado de Confianza (RESICO)',
];

const INITIAL_FORM = {
    logo: null,
    tipo_cambio: '',
    regimen_fiscal: '',
    rfc: '',
    razon_social: '',
    nombre_comercial: '',

    // Domicilio Fiscal
    calle: '',
    no_exterior: '',
    no_interior: '',
    colonia: '',
    codigo_postal: '',
    localidad: '',
    municipio: '',
    estado: 'Michoacán',
    pais: 'México',
    telefono_1: '',
    telefono_2: '',
    email: '',
    pagina_web: '',

    // Domicilio de Operación
    op_calle: '',
    op_no_exterior: '',
    op_no_interior: '',
    op_colonia: '',
    op_codigo_postal: '',
    op_localidad: '',
    op_municipio: '',
    op_estado: 'Michoacán',
    op_pais: 'México',
    op_telefono_1: '',
    op_telefono_2: '',
    op_email: '',
    op_pagina_web: '',

    // Impuestos Federales
    iva_porcentaje: '16',
    retencion_iva_porcentaje: '',
    retencion_isr_porcentaje: '',
    otras_retenciones_porcentaje: '',

    // Acta Constitutiva
    libro_numero: '',
    acta_constitutiva_numero: '',
    acta_fecha: '',
    nombre_licenciado: '',
    notaria_numero: '',
    folio_mercantil: '',
    expedida_en: '',
    giro_mercantil: '',

    // Representantes Legales y Accionistas
    rep_legal_nombre: '',
    rep_legal_telefono: '',
    rep_legal_correo: '',
    accionista_1_nombre: '',
    accionista_1_telefono: '',
    accionista_1_correo: '',
    accionista_2_nombre: '',
    accionista_2_telefono: '',
    accionista_2_correo: '',
    accionista_3_nombre: '',
    accionista_3_telefono: '',
    accionista_3_correo: '',
    accionista_4_nombre: '',
    accionista_4_telefono: '',
    accionista_4_correo: '',

    // Representantes Legales Directivos
    dir_general_nombre: '',
    dir_general_telefono: '',
    dir_general_correo: '',
    dir_admin_nombre: '',
    dir_admin_telefono: '',
    dir_admin_correo: '',
    dir_ventas_nombre: '',
    dir_ventas_telefono: '',
    dir_ventas_correo: '',
    dir_operaciones_nombre: '',
    dir_operaciones_telefono: '',
    dir_operaciones_correo: '',
};

export default function Empresas({ empresas = [] }) {
    const [vistaFormulario, setVistaFormulario] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [empresaActual, setEmpresaActual] = useState(null);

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
    } = useClientPagination(empresas, ['razon_social', 'nombre_comercial', 'rfc', 'municipio'], 15);

    const { data, setData, post, delete: destroy, reset, errors, processing } = useForm(INITIAL_FORM);

    const abrirNuevo = () => {
        setEditandoId(null);
        setEmpresaActual(null);
        reset();
        setVistaFormulario(true);
    };

    const abrirEditar = (emp) => {
        setEditandoId(emp.id);
        setEmpresaActual(emp);
        const valores = {};
        Object.keys(INITIAL_FORM).forEach((key) => {
            if (key === 'logo') {
                valores[key] = null;
            } else {
                valores[key] = emp[key] ?? INITIAL_FORM[key];
            }
        });
        setData(valores);
        setVistaFormulario(true);
    };

    const cerrarFormulario = () => {
        setVistaFormulario(false);
        setEditandoId(null);
        setEmpresaActual(null);
        reset();
    };

    const copiarDomicilioFiscal = () => {
        setData((prev) => ({
            ...prev,
            op_calle: prev.calle,
            op_no_exterior: prev.no_exterior,
            op_no_interior: prev.no_interior,
            op_colonia: prev.colonia,
            op_codigo_postal: prev.codigo_postal,
            op_localidad: prev.localidad,
            op_municipio: prev.municipio,
            op_estado: prev.estado,
            op_pais: prev.pais,
            op_telefono_1: prev.telefono_1,
            op_telefono_2: prev.telefono_2,
            op_email: prev.email,
            op_pagina_web: prev.pagina_web,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            router.post(
                route('catalogos.empresas.update', editandoId),
                { _method: 'put', ...data },
                {
                    forceFormData: true,
                    onSuccess: () => cerrarFormulario(),
                }
            );
        } else {
            post(route('catalogos.empresas.store'), {
                forceFormData: true,
                onSuccess: () => cerrarFormulario(),
            });
        }
    };

    const municipiosFiscal = MEXICO_ESTADOS_MUNICIPIOS[data.estado] || [];
    const municipiosOperacion = MEXICO_ESTADOS_MUNICIPIOS[data.op_estado] || [];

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
                        <Building2 className="w-6 h-6 text-[#0277bd]" />
                        Catálogo de Empresas
                    </h2>

                    {!vistaFormulario ? (
                        <button
                            onClick={abrirNuevo}
                            className="inline-flex items-center gap-2 bg-[#f59e0b] text-white px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-[#d97706] shadow-xs transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Agregar Empresa
                        </button>
                    ) : (
                        <button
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
            <Head title="Empresas" />

            {vistaFormulario ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 1. DATOS GENERALES DE LA EMPRESA */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <Building2 className="w-4 h-4" />
                                {editandoId ? 'Editar Datos de la Empresa' : 'Ingresar Datos de la Empresa'}
                            </span>
                            <span className="text-[11px] font-normal text-sky-100">Campos obligatorios *</span>
                        </div>

                        <div className="p-5 bg-sky-50/40 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Logo de la Empresa</label>
                                    <div className="mt-1 flex items-center gap-3">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => setData('logo', e.target.files[0])}
                                            className="block w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-100 file:text-[#0277bd] hover:file:bg-sky-200"
                                        />
                                        {empresaActual?.logo_path && (
                                            <a
                                                href={`/storage/${empresaActual.logo_path}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0277bd] hover:underline whitespace-nowrap"
                                            >
                                                <ImageIcon className="w-4 h-4" /> Ver logo actual
                                            </a>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>Tipo de Cambio ($)</label>
                                    <input
                                        type="number"
                                        step="0.0001"
                                        placeholder="Ej: 20.50"
                                        value={data.tipo_cambio}
                                        onChange={(e) => setData('tipo_cambio', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Régimen Fiscal</label>
                                    <input
                                        list="regimenes-fiscales"
                                        placeholder="Selecciona o escribe el régimen fiscal"
                                        value={data.regimen_fiscal}
                                        onChange={(e) => setData('regimen_fiscal', e.target.value)}
                                        className={inputClass}
                                    />
                                    <datalist id="regimenes-fiscales">
                                        {REGIMENES_FISCALES.map((reg) => (
                                            <option key={reg} value={reg} />
                                        ))}
                                    </datalist>
                                </div>

                                <div>
                                    <label className={labelClass}>RFC *</label>
                                    <input
                                        type="text"
                                        maxLength={13}
                                        placeholder="RFC"
                                        value={data.rfc}
                                        onChange={(e) => setData('rfc', e.target.value.toUpperCase())}
                                        className={`${inputClass} font-mono uppercase`}
                                    />
                                    {errors.rfc && <p className="text-red-500 text-xs mt-1">{errors.rfc}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Nombre o Razón Social *</label>
                                    <input
                                        type="text"
                                        placeholder="Nombre o Razón Social"
                                        value={data.razon_social}
                                        onChange={(e) => setData('razon_social', e.target.value)}
                                        className={inputClass}
                                    />
                                    {errors.razon_social && (
                                        <p className="text-red-500 text-xs mt-1">{errors.razon_social}</p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Nombre Comercial</label>
                                    <input
                                        type="text"
                                        placeholder="Nombre comercial (opcional)"
                                        value={data.nombre_comercial}
                                        onChange={(e) => setData('nombre_comercial', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2. DOMICILIO FISCAL */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <MapPin className="w-4 h-4" /> Domicilio Fiscal
                            </span>
                        </div>

                        <div className="p-5 bg-sky-50/40 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Calle</label>
                                    <input
                                        type="text"
                                        placeholder="Calle"
                                        value={data.calle}
                                        onChange={(e) => setData('calle', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>No. Exterior</label>
                                    <input
                                        type="text"
                                        placeholder="No. Exterior"
                                        value={data.no_exterior}
                                        onChange={(e) => setData('no_exterior', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>No. Interior</label>
                                    <input
                                        type="text"
                                        placeholder="No. Interior"
                                        value={data.no_interior}
                                        onChange={(e) => setData('no_interior', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="md:col-span-3">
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
                                        maxLength={5}
                                        placeholder="C.P."
                                        value={data.codigo_postal}
                                        onChange={(e) => setData('codigo_postal', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className={labelClass}>Localidad</label>
                                    <input
                                        type="text"
                                        placeholder="Localidad"
                                        value={data.localidad}
                                        onChange={(e) => setData('localidad', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Estado</label>
                                    <select
                                        value={data.estado}
                                        onChange={(e) =>
                                            setData((prev) => ({
                                                ...prev,
                                                estado: e.target.value,
                                                municipio: '',
                                            }))
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">Seleccione</option>
                                        {ESTADOS_MEXICO.map((est) => (
                                            <option key={est} value={est}>
                                                {est}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Alcaldía / Municipio</label>
                                    <input
                                        list="municipios-fiscal"
                                        placeholder="Seleccione o escriba"
                                        value={data.municipio}
                                        onChange={(e) => setData('municipio', e.target.value)}
                                        className={inputClass}
                                    />
                                    <datalist id="municipios-fiscal">
                                        {municipiosFiscal.map((m) => (
                                            <option key={m} value={m} />
                                        ))}
                                    </datalist>
                                </div>
                                <div>
                                    <label className={labelClass}>País</label>
                                    <select
                                        value={data.pais}
                                        onChange={(e) => setData('pais', e.target.value)}
                                        className={inputClass}
                                    >
                                        {PAISES.map((p) => (
                                            <option key={p} value={p}>
                                                {p}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className={labelClass}>Teléfono 1</label>
                                    <input
                                        type="text"
                                        placeholder="Teléfono"
                                        value={data.telefono_1}
                                        onChange={(e) => setData('telefono_1', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Teléfono 2</label>
                                    <input
                                        type="text"
                                        placeholder="Teléfono"
                                        value={data.telefono_2}
                                        onChange={(e) => setData('telefono_2', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Email</label>
                                    <input
                                        type="email"
                                        placeholder="Email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Página Web</label>
                                    <input
                                        type="text"
                                        placeholder="Página Web"
                                        value={data.pagina_web}
                                        onChange={(e) => setData('pagina_web', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 3. DOMICILIO DE OPERACIÓN */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <MapPin className="w-4 h-4" /> Domicilio de Operación
                            </span>
                            <button
                                type="button"
                                onClick={copiarDomicilioFiscal}
                                className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white px-2.5 py-1 rounded text-[11px] font-semibold transition-colors"
                            >
                                <Copy className="w-3 h-3" /> Copiar domicilio fiscal
                            </button>
                        </div>

                        <div className="p-5 bg-sky-50/40 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Calle</label>
                                    <input
                                        type="text"
                                        placeholder="Calle"
                                        value={data.op_calle}
                                        onChange={(e) => setData('op_calle', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>No. Exterior</label>
                                    <input
                                        type="text"
                                        placeholder="No. Exterior"
                                        value={data.op_no_exterior}
                                        onChange={(e) => setData('op_no_exterior', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>No. Interior</label>
                                    <input
                                        type="text"
                                        placeholder="No. Interior"
                                        value={data.op_no_interior}
                                        onChange={(e) => setData('op_no_interior', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="md:col-span-3">
                                    <label className={labelClass}>Colonia</label>
                                    <input
                                        type="text"
                                        placeholder="Colonia"
                                        value={data.op_colonia}
                                        onChange={(e) => setData('op_colonia', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>C.P.</label>
                                    <input
                                        type="text"
                                        maxLength={5}
                                        placeholder="C.P."
                                        value={data.op_codigo_postal}
                                        onChange={(e) => setData('op_codigo_postal', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className={labelClass}>Localidad</label>
                                    <input
                                        type="text"
                                        placeholder="Localidad"
                                        value={data.op_localidad}
                                        onChange={(e) => setData('op_localidad', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Estado</label>
                                    <select
                                        value={data.op_estado}
                                        onChange={(e) =>
                                            setData((prev) => ({
                                                ...prev,
                                                op_estado: e.target.value,
                                                op_municipio: '',
                                            }))
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">Seleccione</option>
                                        {ESTADOS_MEXICO.map((est) => (
                                            <option key={est} value={est}>
                                                {est}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Alcaldía / Municipio</label>
                                    <input
                                        list="municipios-operacion"
                                        placeholder="Seleccione o escriba"
                                        value={data.op_municipio}
                                        onChange={(e) => setData('op_municipio', e.target.value)}
                                        className={inputClass}
                                    />
                                    <datalist id="municipios-operacion">
                                        {municipiosOperacion.map((m) => (
                                            <option key={m} value={m} />
                                        ))}
                                    </datalist>
                                </div>
                                <div>
                                    <label className={labelClass}>País</label>
                                    <select
                                        value={data.op_pais}
                                        onChange={(e) => setData('op_pais', e.target.value)}
                                        className={inputClass}
                                    >
                                        {PAISES.map((p) => (
                                            <option key={p} value={p}>
                                                {p}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className={labelClass}>Teléfono 1</label>
                                    <input
                                        type="text"
                                        placeholder="Teléfono"
                                        value={data.op_telefono_1}
                                        onChange={(e) => setData('op_telefono_1', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Teléfono 2</label>
                                    <input
                                        type="text"
                                        placeholder="Teléfono"
                                        value={data.op_telefono_2}
                                        onChange={(e) => setData('op_telefono_2', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Email</label>
                                    <input
                                        type="email"
                                        placeholder="Email"
                                        value={data.op_email}
                                        onChange={(e) => setData('op_email', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Página Web</label>
                                    <input
                                        type="text"
                                        placeholder="Página Web"
                                        value={data.op_pagina_web}
                                        onChange={(e) => setData('op_pagina_web', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 4. IMPUESTOS FEDERALES */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <Percent className="w-4 h-4" /> Impuestos Federales
                            </span>
                        </div>

                        <div className="p-5 bg-sky-50/40 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <label className={labelClass}>IVA %</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="16"
                                    value={data.iva_porcentaje}
                                    onChange={(e) => setData('iva_porcentaje', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Retención de IVA %</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Retención de IVA"
                                    value={data.retencion_iva_porcentaje}
                                    onChange={(e) => setData('retencion_iva_porcentaje', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Retención ISR %</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Retención ISR"
                                    value={data.retencion_isr_porcentaje}
                                    onChange={(e) => setData('retencion_isr_porcentaje', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Otras Retenciones %</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Otras Retenciones"
                                    value={data.otras_retenciones_porcentaje}
                                    onChange={(e) => setData('otras_retenciones_porcentaje', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    {/* 5. DATOS GENERALES ACTA CONSTITUTIVA */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <Scale className="w-4 h-4" /> Datos Generales Acta Constitutiva
                            </span>
                        </div>

                        <div className="p-5 bg-sky-50/40 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className={labelClass}>Libro Número</label>
                                    <input
                                        type="text"
                                        placeholder="Libro Número"
                                        value={data.libro_numero}
                                        onChange={(e) => setData('libro_numero', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Acta Constitutiva #</label>
                                    <input
                                        type="text"
                                        placeholder="Número Acta Constitutiva"
                                        value={data.acta_constitutiva_numero}
                                        onChange={(e) => setData('acta_constitutiva_numero', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Fecha</label>
                                    <input
                                        type="date"
                                        value={data.acta_fecha}
                                        onChange={(e) => setData('acta_fecha', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className={labelClass}>Nombre del Licenciado</label>
                                    <input
                                        type="text"
                                        placeholder="Nombre del Licenciado"
                                        value={data.nombre_licenciado}
                                        onChange={(e) => setData('nombre_licenciado', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Notaría #</label>
                                    <input
                                        type="text"
                                        placeholder="Notaría #"
                                        value={data.notaria_numero}
                                        onChange={(e) => setData('notaria_numero', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Folio Mercantil</label>
                                    <input
                                        type="text"
                                        placeholder="Folio Mercantil"
                                        value={data.folio_mercantil}
                                        onChange={(e) => setData('folio_mercantil', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Expedida En</label>
                                    <input
                                        type="text"
                                        placeholder="Lugar de expedición"
                                        value={data.expedida_en}
                                        onChange={(e) => setData('expedida_en', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Giro Mercantil</label>
                                    <input
                                        type="text"
                                        placeholder="Giro Mercantil"
                                        value={data.giro_mercantil}
                                        onChange={(e) => setData('giro_mercantil', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 6. REPRESENTANTES LEGALES Y ACCIONISTAS */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <Users className="w-4 h-4" /> Representantes Legales y Accionistas
                            </span>
                        </div>

                        <div className="p-5 bg-sky-50/40 space-y-3">
                            <div className="hidden md:grid md:grid-cols-4 gap-4 text-xs font-bold text-slate-600 uppercase pb-1 border-b border-sky-200">
                                <span>Cargo / Rol</span>
                                <span>Nombre</span>
                                <span>Teléfono</span>
                                <span>Correo</span>
                            </div>

                            {[
                                { label: 'Representante Legal', prefix: 'rep_legal' },
                                { label: 'Accionista 1', prefix: 'accionista_1' },
                                { label: 'Accionista 2', prefix: 'accionista_2' },
                                { label: 'Accionista 3', prefix: 'accionista_3' },
                                { label: 'Accionista 4', prefix: 'accionista_4' },
                            ].map((item) => (
                                <div
                                    key={item.prefix}
                                    className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center py-1"
                                >
                                    <span className="text-xs font-bold text-slate-700 uppercase">
                                        {item.label}:
                                    </span>
                                    <input
                                        type="text"
                                        placeholder="Nombre"
                                        value={data[`${item.prefix}_nombre`]}
                                        onChange={(e) => setData(`${item.prefix}_nombre`, e.target.value)}
                                        className={inputClass}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Teléfono"
                                        value={data[`${item.prefix}_telefono`]}
                                        onChange={(e) => setData(`${item.prefix}_telefono`, e.target.value)}
                                        className={inputClass}
                                    />
                                    <input
                                        type="email"
                                        placeholder="Correo"
                                        value={data[`${item.prefix}_correo`]}
                                        onChange={(e) => setData(`${item.prefix}_correo`, e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 7. DATOS REPRESENTANTES LEGALES DIRECTIVOS */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <Briefcase className="w-4 h-4" /> Datos Representantes Legales Directivos
                            </span>
                        </div>

                        <div className="p-5 bg-sky-50/40 space-y-3">
                            <div className="hidden md:grid md:grid-cols-4 gap-4 text-xs font-bold text-slate-600 uppercase pb-1 border-b border-sky-200">
                                <span>Dirección</span>
                                <span>Nombre</span>
                                <span>Teléfono</span>
                                <span>Correo</span>
                            </div>

                            {[
                                { label: 'Director General', prefix: 'dir_general' },
                                { label: 'Director Administrativo', prefix: 'dir_admin' },
                                { label: 'Director de Ventas', prefix: 'dir_ventas' },
                                { label: 'Director de Operaciones', prefix: 'dir_operaciones' },
                            ].map((item) => (
                                <div
                                    key={item.prefix}
                                    className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center py-1"
                                >
                                    <span className="text-xs font-bold text-slate-700 uppercase">
                                        {item.label}:
                                    </span>
                                    <input
                                        type="text"
                                        placeholder="Nombre"
                                        value={data[`${item.prefix}_nombre`]}
                                        onChange={(e) => setData(`${item.prefix}_nombre`, e.target.value)}
                                        className={inputClass}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Teléfono"
                                        value={data[`${item.prefix}_telefono`]}
                                        onChange={(e) => setData(`${item.prefix}_telefono`, e.target.value)}
                                        className={inputClass}
                                    />
                                    <input
                                        type="email"
                                        placeholder="Correo"
                                        value={data[`${item.prefix}_correo`]}
                                        onChange={(e) => setData(`${item.prefix}_correo`, e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* BOTONES DE GUARDADO */}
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
                            {editandoId ? 'Actualizar Empresa' : 'Guardar Empresa'}
                        </button>
                    </div>
                </form>
            ) : (
                /* ================= TABLA PRINCIPAL DE EMPRESAS ================= */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Empresas Registradas ({filtrados.length})
                        </h3>

                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar razón social, RFC o ciudad..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-[#0277bd] text-white">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Logo</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Razón Social / Comercial</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">RFC / Régimen</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Ubicación Fiscal</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Contacto</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginados.length > 0 ? (
                                    paginados.map((emp) => (
                                        <tr key={emp.id} className="hover:bg-sky-50/50">
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {emp.logo_path ? (
                                                    <img
                                                        src={`/storage/${emp.logo_path}`}
                                                        alt={emp.razon_social}
                                                        className="w-10 h-10 object-contain rounded border border-gray-200 bg-white p-0.5"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded bg-sky-100 text-[#0277bd] flex items-center justify-center font-bold text-xs">
                                                        EMP
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-bold text-gray-900">{emp.razon_social}</div>
                                                {emp.nombre_comercial && emp.nombre_comercial !== emp.razon_social && (
                                                    <div className="text-xs text-gray-500">{emp.nombre_comercial}</div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <span className="text-xs font-mono font-bold text-[#0277bd] bg-sky-50 px-2 py-1 rounded border border-sky-200">
                                                    {emp.rfc}
                                                </span>
                                                {emp.regimen_fiscal && (
                                                    <div className="text-[11px] text-gray-500 mt-1 max-w-[200px] truncate">
                                                        {emp.regimen_fiscal}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                <div>{emp.municipio || '-'}, {emp.estado || '-'}</div>
                                                <div className="text-gray-400">C.P. {emp.codigo_postal || '-'}</div>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                <div>{emp.telefono_1 || '-'}</div>
                                                <div className="text-gray-400">{emp.email || '-'}</div>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                                                <button
                                                    onClick={() => abrirEditar(emp)}
                                                    className="p-1.5 text-[#0277bd] hover:bg-sky-50 rounded-lg"
                                                    title="Editar"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm(`¿Eliminar la empresa "${emp.razon_social}"?`) &&
                                                        destroy(route('catalogos.empresas.destroy', emp.id))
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
                                            No hay empresas registradas aún.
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
        </AuthenticatedLayout>
    );
}