import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { MEXICO_ESTADOS_MUNICIPIOS } from '@/Data/mexicoGeo';
import { Head, useForm } from '@inertiajs/react';
import {
    Truck,
    Plus,
    Pencil,
    Trash2,
    X,
    MapPin,
    Landmark,
    Phone,
    Globe,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const ESTADOS_MEXICO = Object.keys(MEXICO_ESTADOS_MUNICIPIOS);
const PAISES = ['México', 'Estados Unidos', 'Canadá', 'China', 'Alemania', 'España', 'Otro'];

const INITIAL_FORM = {
    // Datos de Proveedor
    area_id: '',
    comprador_id: '',
    razon_social: '',
    nombre_comercial: '',
    rfc: '',
    descuento: '',
    linea_credito: '',
    dias_credito: '',
    tipo_proveedor: 'Nacional',

    // Dirección del Proveedor
    calle: '',
    no_exterior: '',
    no_interior: '',
    colonia: '',
    codigo_postal: '',
    municipio: '',
    estado: 'Michoacán',
    pais: 'México',

    // Datos Bancarios
    banco_mn: '',
    cuenta_mn: '',
    clabe_mn: '',
    banco_usd: '',
    cuenta_usd: '',
    clabe_usd: '',
    beneficiary: '',
    beneficiary_bank_name: '',
    beneficiary_address: '',
    account_intl: '',
    swift_code: '',

    // Datos de Contacto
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

    // Redes y Web
    pagina_web: '',
    facebook: '',
    instagram: '',
    twitter: '',
};

export default function Proveedores({ proveedores = [], areas = [], usuarios = [] }) {
    const [vistaFormulario, setVistaFormulario] = useState(false);
    const [editandoId, setEditandoId] = useState(null);

    const proveedoresPlanos = useMemo(
        () =>
            proveedores.map((p) => ({
                ...p,
                areaNombre: p.area?.nombre || 'General',
                compradorNombre: p.comprador?.name || 'Sin asignar',
            })),
        [proveedores]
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
        proveedoresPlanos,
        ['razon_social', 'nombre_comercial', 'rfc', 'areaNombre', 'tipo_proveedor'],
        15
    );

    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm(INITIAL_FORM);

    const abrirNuevo = () => {
        setEditandoId(null);
        reset();
        setVistaFormulario(true);
    };

    const abrirEditar = (prov) => {
        setEditandoId(prov.id);
        const valores = {};
        Object.keys(INITIAL_FORM).forEach((key) => {
            valores[key] = prov[key] ?? INITIAL_FORM[key];
        });
        setData(valores);
        setVistaFormulario(true);
    };

    const cerrarFormulario = () => {
        setVistaFormulario(false);
        setEditandoId(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editandoId) {
            put(route('catalogos.proveedores.update', editandoId), {
                onSuccess: () => cerrarFormulario(),
            });
        } else {
            post(route('catalogos.proveedores.store'), {
                onSuccess: () => cerrarFormulario(),
            });
        }
    };

    const municipiosDisponibles = MEXICO_ESTADOS_MUNICIPIOS[data.estado] || [];

    const inputClass =
        'mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]';
    const labelClass = 'block text-xs font-bold text-slate-700 uppercase';
    const sectionHeaderClass =
        'bg-[#0277bd] text-white px-4 py-2.5 rounded-t-xl font-bold text-xs tracking-wider uppercase flex items-center gap-2';

    const badgeTipo = (tipo) => {
        if (tipo === 'Internacional') return 'bg-amber-100 text-amber-800 border-amber-200';
        if (tipo === 'Ambos') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
        return 'bg-sky-100 text-[#0277bd] border-sky-200';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <Truck className="w-6 h-6 text-[#0277bd]" />
                        Catálogo de Proveedores
                    </h2>

                    {!vistaFormulario ? (
                        <button
                            onClick={abrirNuevo}
                            className="inline-flex items-center gap-2 bg-[#f59e0b] text-white px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-[#d97706] shadow-xs transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Agregar Proveedor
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
            <Head title="Proveedores" />

            {vistaFormulario ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 1. DATOS DE PROVEEDOR Y DIRECCIÓN DEL PROVEEDOR */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Columna Izquierda: Datos de Proveedor */}
                        <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                            <div className={sectionHeaderClass}>
                                <Truck className="w-4 h-4" /> Datos de Proveedor
                            </div>

                            <div className="p-5 bg-sky-50/40 space-y-3.5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className={labelClass}>Área</label>
                                        <select
                                            value={data.area_id}
                                            onChange={(e) => setData('area_id', e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="">Seleccione</option>
                                            {areas.map((a) => (
                                                <option key={a.id} value={a.id}>
                                                    {a.nombre}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className={labelClass}>Tipo de Proveedor *</label>
                                        <select
                                            value={data.tipo_proveedor}
                                            onChange={(e) => setData('tipo_proveedor', e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="Nacional">Compra Nacional</option>
                                            <option value="Internacional">Compra Internacional</option>
                                            <option value="Ambos">Ambos (Nacional e Internacional)</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>Razón Social *</label>
                                    <input
                                        type="text"
                                        placeholder="Nombre o Razón Social del Proveedor"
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
                                        placeholder="Nombre Comercial"
                                        value={data.nombre_comercial}
                                        onChange={(e) => setData('nombre_comercial', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className={labelClass}>Comprador Asignado</label>
                                        <select
                                            value={data.comprador_id}
                                            onChange={(e) => setData('comprador_id', e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="">Seleccione</option>
                                            {usuarios.map((u) => (
                                                <option key={u.id} value={u.id}>
                                                    {u.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className={labelClass}>RFC</label>
                                        <input
                                            type="text"
                                            maxLength={15}
                                            placeholder="RFC"
                                            value={data.rfc}
                                            onChange={(e) => setData('rfc', e.target.value.toUpperCase())}
                                            className={`${inputClass} font-mono uppercase`}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className={labelClass}>Descuento (%)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="100"
                                            placeholder="Únicamente número"
                                            value={data.descuento}
                                            onChange={(e) => setData('descuento', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Línea de Crédito ($)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            placeholder="0.00"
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
                                            placeholder="Ej: 30"
                                            value={data.dias_credito}
                                            onChange={(e) => setData('dias_credito', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Columna Derecha: Dirección del Proveedor */}
                        <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                            <div className={sectionHeaderClass}>
                                <MapPin className="w-4 h-4" /> Dirección del Proveedor
                            </div>

                            <div className="p-5 bg-sky-50/40 space-y-3.5">
                                <div>
                                    <label className={labelClass}>Calle / Dirección</label>
                                    <input
                                        type="text"
                                        placeholder="Dirección"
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
                                            maxLength={10}
                                            placeholder="C.P."
                                            value={data.codigo_postal}
                                            onChange={(e) => setData('codigo_postal', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

                                    <div>
                                        <label className={labelClass}>Estado</label>
                                        {data.pais === 'México' ? (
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
                                        ) : (
                                            <input
                                                type="text"
                                                placeholder="Estado / Provincia"
                                                value={data.estado}
                                                onChange={(e) => setData('estado', e.target.value)}
                                                className={inputClass}
                                            />
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>Del. / Municipio / Ciudad</label>
                                    <input
                                        list="municipios-proveedor"
                                        placeholder="Municipio o Ciudad"
                                        value={data.municipio}
                                        onChange={(e) => setData('municipio', e.target.value)}
                                        className={inputClass}
                                    />
                                    <datalist id="municipios-proveedor">
                                        {municipiosDisponibles.map((m) => (
                                            <option key={m} value={m} />
                                        ))}
                                    </datalist>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2. DATOS BANCARIOS */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <Landmark className="w-4 h-4" /> Datos Bancarios
                        </div>

                        <div className="p-5 bg-sky-50/40 grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Cuentas Nacionales (M.N. y U.S.D.) */}
                            <div className="space-y-4">
                                <div className="bg-white p-3.5 rounded-lg border border-sky-200 space-y-3">
                                    <p className="text-xs font-bold text-[#0277bd] uppercase border-b pb-1">
                                        Cuenta Moneda Nacional (M.N.)
                                    </p>
                                    <div>
                                        <label className={labelClass}>Banco M.N.</label>
                                        <input
                                            type="text"
                                            placeholder="Banco M.N."
                                            value={data.banco_mn}
                                            onChange={(e) => setData('banco_mn', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className={labelClass}>Cuenta</label>
                                            <input
                                                type="text"
                                                placeholder="Cuenta"
                                                value={data.cuenta_mn}
                                                onChange={(e) => setData('cuenta_mn', e.target.value)}
                                                className={inputClass}
                                            />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Cuenta Interbancaria (CLABE)</label>
                                            <input
                                                type="text"
                                                maxLength={18}
                                                placeholder="Cuenta Interbancaria"
                                                value={data.clabe_mn}
                                                onChange={(e) => setData('clabe_mn', e.target.value)}
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white p-3.5 rounded-lg border border-sky-200 space-y-3">
                                    <p className="text-xs font-bold text-[#0277bd] uppercase border-b pb-1">
                                        Cuenta Dólares (U.S.D.)
                                    </p>
                                    <div>
                                        <label className={labelClass}>Banco U.S.D.</label>
                                        <input
                                            type="text"
                                            placeholder="Banco U.S.D."
                                            value={data.banco_usd}
                                            onChange={(e) => setData('banco_usd', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className={labelClass}>Cuenta</label>
                                            <input
                                                type="text"
                                                placeholder="Cuenta"
                                                value={data.cuenta_usd}
                                                onChange={(e) => setData('cuenta_usd', e.target.value)}
                                                className={inputClass}
                                            />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Cuenta Interbancaria</label>
                                            <input
                                                type="text"
                                                placeholder="Cuenta Interbancaria"
                                                value={data.clabe_usd}
                                                onChange={(e) => setData('clabe_usd', e.target.value)}
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Transferencias Internacionales (Wire / SWIFT) */}
                            <div className="bg-white p-4 rounded-lg border border-sky-200 space-y-3">
                                <p className="text-xs font-bold text-[#0277bd] uppercase border-b pb-1">
                                    Datos Transferencia Internacional (SWIFT / Wire)
                                </p>
                                <div>
                                    <label className={labelClass}>Beneficiary</label>
                                    <input
                                        type="text"
                                        placeholder="Beneficiary"
                                        value={data.beneficiary}
                                        onChange={(e) => setData('beneficiary', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Beneficiary Bank Name</label>
                                    <input
                                        type="text"
                                        placeholder="Beneficiary Bank Name"
                                        value={data.beneficiary_bank_name}
                                        onChange={(e) => setData('beneficiary_bank_name', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Beneficiary Address</label>
                                    <input
                                        type="text"
                                        placeholder="Beneficiary Address"
                                        value={data.beneficiary_address}
                                        onChange={(e) => setData('beneficiary_address', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className={labelClass}>Account</label>
                                        <input
                                            type="text"
                                            placeholder="Account"
                                            value={data.account_intl}
                                            onChange={(e) => setData('account_intl', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>SWIFT Code</label>
                                        <input
                                            type="text"
                                            placeholder="SWIFT Code"
                                            value={data.swift_code}
                                            onChange={(e) => setData('swift_code', e.target.value.toUpperCase())}
                                            className={`${inputClass} font-mono uppercase`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 3. DATOS DE CONTACTO Y REDES SOCIALES */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <Phone className="w-4 h-4" /> Datos de Contacto y Redes Sociales
                        </div>

                        <div className="p-5 bg-sky-50/40 space-y-4">
                            {[1, 2, 3].map((num) => (
                                <div
                                    key={num}
                                    className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-white p-3 rounded-lg border border-sky-200"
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
                                    </div>
                                </div>
                            ))}

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-sky-200">
                                <div>
                                    <label className={labelClass}>
                                        <span className="inline-flex items-center gap-1">
                                            <Globe className="w-3.5 h-3.5 text-[#0277bd]" /> Página Web
                                        </span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="www.proveedor.com"
                                        value={data.pagina_web}
                                        onChange={(e) => setData('pagina_web', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Facebook</label>
                                    <input
                                        type="text"
                                        placeholder="Facebook"
                                        value={data.facebook}
                                        onChange={(e) => setData('facebook', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Instagram</label>
                                    <input
                                        type="text"
                                        placeholder="@instagram"
                                        value={data.instagram}
                                        onChange={(e) => setData('instagram', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Twitter / X</label>
                                    <input
                                        type="text"
                                        placeholder="@twitter"
                                        value={data.twitter}
                                        onChange={(e) => setData('twitter', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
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
                            Regresar / Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-6 py-2.5 text-sm font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50 shadow-xs"
                        >
                            {editandoId ? 'Actualizar Proveedor' : 'Guardar Proveedor'}
                        </button>
                    </div>
                </form>
            ) : (
                /* ================= TABLA PRINCIPAL DE PROVEEDORES ================= */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Proveedores Registrados ({filtrados.length})
                        </h3>

                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar razón social, RFC, área o tipo..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-[#0277bd] text-white">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Proveedor</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Área / Comprador</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold uppercase">Tipo Compra</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Crédito / Desc.</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Contacto Principal</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginados.length > 0 ? (
                                    paginados.map((prov) => (
                                        <tr key={prov.id} className="hover:bg-sky-50/50">
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-bold text-gray-900">
                                                    {prov.razon_social}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {prov.nombre_comercial || '-'}{' '}
                                                    {prov.rfc && (
                                                        <span className="font-mono text-[#0277bd] ml-1">
                                                            ({prov.rfc})
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-xs">
                                                <span className="px-2 py-0.5 font-semibold rounded-full bg-sky-100 text-[#0277bd]">
                                                    {prov.areaNombre}
                                                </span>
                                                <div className="text-gray-500 mt-1">
                                                    Comp: {prov.compradorNombre}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap">
                                                <span
                                                    className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${badgeTipo(
                                                        prov.tipo_proveedor
                                                    )}`}
                                                >
                                                    {prov.tipo_proveedor}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">
                                                <div>
                                                    Línea:{' '}
                                                    <strong>
                                                        ${Number(prov.linea_credito || 0).toLocaleString('es-MX')}
                                                    </strong>
                                                </div>
                                                <div className="text-gray-500">
                                                    {prov.dias_credito || 0} días • Desc: {prov.descuento || 0}%
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                <div className="font-semibold text-gray-800">
                                                    {prov.contacto_1_nombre || '-'}
                                                </div>
                                                <div className="text-gray-500">
                                                    {prov.contacto_1_celular || prov.contacto_1_telefono || '-'}{' '}
                                                    {prov.contacto_1_email ? `• ${prov.contacto_1_email}` : ''}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                                                <button
                                                    onClick={() => abrirEditar(prov)}
                                                    className="p-1.5 text-[#0277bd] hover:bg-sky-50 rounded-lg"
                                                    title="Editar"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm(
                                                            `¿Eliminar el proveedor "${prov.razon_social}"?`
                                                        ) && destroy(route('catalogos.proveedores.destroy', prov.id))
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
                                            No hay proveedores registrados aún.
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