import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import ModalCatalogoRapido from '@/Components/ModalCatalogoRapido';

import FormAudio from './FormAudio';
import FormIluminacion from './FormIluminacion';
import FormPantalla from './FormPantalla';
import FormEstructuraMotor from './FormEstructuraMotor';
import FormVideo from './FormVideo';
import FormDepartamento from './FormDepartamento';

import {
    Package,
    Plus,
    Pencil,
    Trash2,
    X,
    DollarSign,
    Truck,
    Image as ImageIcon,
    Layers,
    History,
    FileText,
    ShoppingBag,
} from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

const CATEGORIAS_INVENTARIO = [
    { key: 'general', label: 'GENERAL' },
    { key: 'pantalla', label: 'PANTALLA' },
    { key: 'audio', label: 'AUDIO' },
    { key: 'video', label: 'VIDEO' },
    { key: 'estructura', label: 'ESTRUCTURA' },
    { key: 'iluminacion', label: 'ILUMINACIÓN' },
    { key: 'departamento', label: 'POR DEPARTAMENTO' },
];

const INITIAL_FORM = {
    tipo_articulo: 'general',
    area_id: '',
    familia_id: '',
    subfamilia_id: '',
    nombre: '',
    marca: '',
    modelo: '',
    unidad_metrica_id: '',
    almacen_id: '',
    ubicacion_id: '',
    tipo_moneda: 'MXN',
    existencia: '',
    precio_compra: '',
    precio_venta: '',
    precio_1: '',
    precio_2: '',
    precio_3: '',
    precio_4: '',
    precio_5: '',
    imagen: null,
    archivo_especificaciones: null,
    archivo_diagrama: null,
    archivo_packing_list: null,
    proveedor_1_id: '',
    proveedor_2_id: '',
    proveedor_3_id: '',
    especificaciones: {},
};

const formatDinero = (valor, moneda = 'MXN') =>
    new Intl.NumberFormat(moneda === 'USD' ? 'en-US' : 'es-MX', {
        style: 'currency',
        currency: moneda === 'USD' ? 'USD' : 'MXN',
    }).format(Number(valor || 0));

export default function Index({
    articulos = [],
    areas = [],
    familias = [],
    subfamilias = [],
    unidades = [],
    almacenes = [],
    ubicaciones = [],
    proveedores = [],
}) {
    const [vistaFormulario, setVistaFormulario] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [articuloActual, setArticuloActual] = useState(null);
    const [filtroCategoria, setFiltroCategoria] = useState('todos');

    const [listaAreas, setListaAreas] = useState(areas);
    const [listaFamilias, setListaFamilias] = useState(familias);
    const [listaSubfamilias, setListaSubfamilias] = useState(subfamilias);
    const [listaUnidades, setListaUnidades] = useState(unidades);
    const [listaAlmacenes, setListaAlmacenes] = useState(almacenes);
    const [listaUbicaciones, setListaUbicaciones] = useState(ubicaciones);
    const [modalCatalogoTipo, setModalCatalogoTipo] = useState(null);

    // Estados para modal de Historial de Compras del Artículo
    const [modalHistorialOpen, setModalHistorialOpen] = useState(false);
    const [cargandoHistorial, setCargandoHistorial] = useState(false);
    const [historialData, setHistorialData] = useState(null);

    const articulosFiltradosCategoria = useMemo(() => {
        const base =
            filtroCategoria === 'todos'
                ? articulos
                : articulos.filter((a) => (a.tipo_articulo || 'general') === filtroCategoria);

        return base.map((a) => ({
            ...a,
            areaNombre: a.area?.nombre || '-',
            familiaNombre: a.familia?.nombre || '-',
            almacenNombre: a.almacen?.nombre || '-',
        }));
    }, [articulos, filtroCategoria]);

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
        articulosFiltradosCategoria,
        ['nombre', 'marca', 'modelo', 'areaNombre', 'familiaNombre', 'almacenNombre'],
        15
    );

    const { data, setData, delete: destroy, reset, errors, processing } = useForm(INITIAL_FORM);

    const familiasFiltradas = useMemo(() => {
        if (!data.area_id) return listaFamilias;
        return listaFamilias.filter((f) => String(f.area_id) === String(data.area_id));
    }, [listaFamilias, data.area_id]);

    const subfamiliasFiltradas = useMemo(() => {
        if (!data.familia_id) return listaSubfamilias;
        return listaSubfamilias.filter((s) => String(s.familia_id) === String(data.familia_id));
    }, [listaSubfamilias, data.familia_id]);

    const abrirHistorialCompras = async (art) => {
        setModalHistorialOpen(true);
        setCargandoHistorial(true);
        setHistorialData({
            articulo: art,
            resumen: {},
            movimientos: [],
        });

        try {
            const response = await fetch(route('inventario.historial-compras', art.id), {
                headers: { Accept: 'application/json' },
            });
            const json = await response.json();
            setHistorialData(json);
        } catch (error) {
            console.error('Error al cargar historial de compras:', error);
        } finally {
            setCargandoHistorial(false);
        }
    };

    const abrirNuevo = (tipoDefault = 'general') => {
        setEditandoId(null);
        setArticuloActual(null);
        reset();
        setData('tipo_articulo', tipoDefault === 'todos' ? 'general' : tipoDefault);
        setVistaFormulario(true);
    };

    const abrirEditar = (art) => {
        setEditandoId(art.id);
        setArticuloActual(art);
        const valores = {};
        Object.keys(INITIAL_FORM).forEach((key) => {
            if (
                [
                    'imagen',
                    'archivo_especificaciones',
                    'archivo_diagrama',
                    'archivo_packing_list',
                ].includes(key)
            ) {
                valores[key] = null;
            } else if (key === 'especificaciones') {
                valores[key] =
                    typeof art.especificaciones === 'string'
                        ? JSON.parse(art.especificaciones || '{}')
                        : art.especificaciones || {};
            } else {
                valores[key] = art[key] ?? INITIAL_FORM[key];
            }
        });
        setData(valores);
        setVistaFormulario(true);
    };

    const cerrarFormulario = () => {
        setVistaFormulario(false);
        setEditandoId(null);
        setArticuloActual(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = {
            ...data,
            especificaciones: JSON.stringify(data.especificaciones || {}),
        };

        if (editandoId) {
            router.post(
                route('inventario.update', editandoId),
                { _method: 'put', ...payload },
                {
                    forceFormData: true,
                    onSuccess: () => cerrarFormulario(),
                }
            );
        } else {
            router.post(route('inventario.store'), payload, {
                forceFormData: true,
                onSuccess: () => cerrarFormulario(),
            });
        }
    };

    const abrirCatalogoRapido = (tipo) => {
        setModalCatalogoTipo(tipo);
    };

    const handleCatalogoCreado = (tipo, registro) => {
        if (tipo === 'area') {
            setListaAreas((prev) => [...prev, registro]);
            setData((prev) => ({
                ...prev,
                area_id: String(registro.id),
                familia_id: '',
                subfamilia_id: '',
            }));
        } else if (tipo === 'familia') {
            setListaFamilias((prev) => [...prev, registro]);
            setData((prev) => ({
                ...prev,
                area_id: String(registro.area_id || prev.area_id),
                familia_id: String(registro.id),
                subfamilia_id: '',
            }));
        } else if (tipo === 'subfamilia') {
            setListaSubfamilias((prev) => [...prev, registro]);
            setData((prev) => ({
                ...prev,
                familia_id: String(registro.familia_id || prev.familia_id),
                subfamilia_id: String(registro.id),
            }));
        } else if (tipo === 'unidad') {
            setListaUnidades((prev) => [...prev, registro]);
            setData('unidad_metrica_id', String(registro.id));
        } else if (tipo === 'almacen') {
            setListaAlmacenes((prev) => [...prev, registro]);
            setData('almacen_id', String(registro.id));
        } else if (tipo === 'ubicacion') {
            setListaUbicaciones((prev) => [...prev, registro]);
            setData('ubicacion_id', String(registro.id));
        }
    };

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
                        <Package className="w-6 h-6 text-[#0277bd]" />
                        Inventario de Equipos y Artículos
                    </h2>

                    {!vistaFormulario ? (
                        <button
                            onClick={() => abrirNuevo(filtroCategoria)}
                            className="inline-flex items-center gap-2 bg-[#f59e0b] text-white px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-[#d97706] shadow-xs transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Agregar Artículo
                        </button>
                    ) : (
                        <div className="flex items-center gap-2">
                            {articuloActual && (
                                <button
                                    type="button"
                                    onClick={() => abrirHistorialCompras(articuloActual)}
                                    className="inline-flex items-center gap-2 bg-amber-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-amber-600 transition-colors"
                                >
                                    <History className="w-4 h-4" />
                                    Historial de Compras
                                </button>
                            )}
                            <button
                                onClick={cerrarFormulario}
                                className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors"
                            >
                                <X className="w-4 h-4" />
                                Regresar al Inventario
                            </button>
                        </div>
                    )}
                </div>
            }
        >
            <Head title="Inventario Equipos" />

            {/* BARRA DE CATEGORÍAS */}
            <div className="bg-white p-3 rounded-xl border border-sky-200 shadow-sm mb-6 flex flex-wrap gap-2">
                {!vistaFormulario && (
                    <button
                        type="button"
                        onClick={() => setFiltroCategoria('todos')}
                        className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase transition-colors ${
                            filtroCategoria === 'todos'
                                ? 'bg-[#f59e0b] text-white shadow-xs'
                                : 'bg-[#0277bd] text-white hover:bg-[#01579b]'
                        }`}
                    >
                        TODOS ({articulos.length})
                    </button>
                )}

                {CATEGORIAS_INVENTARIO.map((cat) => {
                    const activo = vistaFormulario
                        ? data.tipo_articulo === cat.key
                        : filtroCategoria === cat.key;

                    return (
                        <button
                            key={cat.key}
                            type="button"
                            onClick={() => {
                                if (vistaFormulario) {
                                    setData('tipo_articulo', cat.key);
                                } else {
                                    setFiltroCategoria(cat.key);
                                }
                            }}
                            className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase transition-colors ${
                                activo
                                    ? 'bg-[#f59e0b] text-white shadow-xs'
                                    : 'bg-[#0277bd] text-white hover:bg-[#01579b]'
                            }`}
                        >
                            {cat.label}
                        </button>
                    );
                })}
            </div>

            {vistaFormulario ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {data.tipo_articulo === 'audio' ? (
                        <FormAudio
                            data={data}
                            setData={setData}
                            areas={listaAreas}
                            familiasFiltradas={familiasFiltradas}
                            subfamiliasFiltradas={subfamiliasFiltradas}
                            ubicaciones={listaUbicaciones}
                            proveedores={proveedores}
                            articuloActual={articuloActual}
                            abrirCatalogoRapido={abrirCatalogoRapido}
                            errors={errors}
                        />
                    ) : data.tipo_articulo === 'iluminacion' ? (
                        <FormIluminacion
                            data={data}
                            setData={setData}
                            areas={listaAreas}
                            familiasFiltradas={familiasFiltradas}
                            subfamiliasFiltradas={subfamiliasFiltradas}
                            ubicaciones={listaUbicaciones}
                            proveedores={proveedores}
                            articuloActual={articuloActual}
                            abrirCatalogoRapido={abrirCatalogoRapido}
                            errors={errors}
                        />
                    ) : data.tipo_articulo === 'pantalla' ? (
                        <FormPantalla
                            data={data}
                            setData={setData}
                            articulos={articulos}
                            areas={listaAreas}
                            familiasFiltradas={familiasFiltradas}
                            subfamiliasFiltradas={subfamiliasFiltradas}
                            ubicaciones={listaUbicaciones}
                            proveedores={proveedores}
                            articuloActual={articuloActual}
                            abrirCatalogoRapido={abrirCatalogoRapido}
                            errors={errors}
                        />
                    ) : data.tipo_articulo === 'estructura' ? (
                        <FormEstructuraMotor
                            data={data}
                            setData={setData}
                            areas={listaAreas}
                            familiasFiltradas={familiasFiltradas}
                            subfamiliasFiltradas={subfamiliasFiltradas}
                            ubicaciones={listaUbicaciones}
                            proveedores={proveedores}
                            articuloActual={articuloActual}
                            abrirCatalogoRapido={abrirCatalogoRapido}
                            errors={errors}
                        />
                    ) : data.tipo_articulo === 'video' ? (
                        <FormVideo
                            data={data}
                            setData={setData}
                            areas={listaAreas}
                            familiasFiltradas={familiasFiltradas}
                            subfamiliasFiltradas={subfamiliasFiltradas}
                            ubicaciones={listaUbicaciones}
                            proveedores={proveedores}
                            articuloActual={articuloActual}
                            abrirCatalogoRapido={abrirCatalogoRapido}
                            errors={errors}
                        />
                    ) : data.tipo_articulo === 'departamento' ? (
                        <FormDepartamento
                            data={data}
                            setData={setData}
                            areas={listaAreas}
                            familiasFiltradas={familiasFiltradas}
                            subfamiliasFiltradas={subfamiliasFiltradas}
                            ubicaciones={listaUbicaciones}
                            proveedores={proveedores}
                            articuloActual={articuloActual}
                            abrirCatalogoRapido={abrirCatalogoRapido}
                            errors={errors}
                        />
                    ) : (
                        <>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* COLUMNA IZQUIERDA */}
                                <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                                    <div className={sectionHeaderClass}>
                                        <span className="flex items-center gap-2">
                                            <Layers className="w-4 h-4" />
                                            {editandoId ? 'Editar Artículo' : 'Registrar Artículos'} —{' '}
                                            {data.tipo_articulo.toUpperCase()}
                                        </span>
                                    </div>

                                    <div className="p-5 bg-sky-50/40 space-y-3.5">
                                        <div>
                                            <label className={labelClass}>Área</label>
                                            <div className="flex gap-2 mt-1">
                                                <select
                                                    value={data.area_id}
                                                    onChange={(e) =>
                                                        setData((prev) => ({
                                                            ...prev,
                                                            area_id: e.target.value,
                                                            familia_id: '',
                                                            subfamilia_id: '',
                                                        }))
                                                    }
                                                    className="block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                                >
                                                    <option value="">Seleccione</option>
                                                    {listaAreas.map((a) => (
                                                        <option key={a.id} value={a.id}>
                                                            {a.nombre}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={() => abrirCatalogoRapido('area')}
                                                    className="px-3 py-2 bg-[#0277bd] text-white rounded-lg hover:bg-[#01579b] shrink-0"
                                                    title="Agregar Área"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelClass}>Familia</label>
                                            <div className="flex gap-2 mt-1">
                                                <select
                                                    value={data.familia_id}
                                                    onChange={(e) =>
                                                        setData((prev) => ({
                                                            ...prev,
                                                            familia_id: e.target.value,
                                                            subfamilia_id: '',
                                                        }))
                                                    }
                                                    className="block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                                >
                                                    <option value="">Seleccione</option>
                                                    {familiasFiltradas.map((f) => (
                                                        <option key={f.id} value={f.id}>
                                                            {f.nombre}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={() => abrirCatalogoRapido('familia')}
                                                    className="px-3 py-2 bg-[#0277bd] text-white rounded-lg hover:bg-[#01579b] shrink-0"
                                                    title="Agregar Familia"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelClass}>Sub-Familia</label>
                                            <div className="flex gap-2 mt-1">
                                                <select
                                                    value={data.subfamilia_id}
                                                    onChange={(e) => setData('subfamilia_id', e.target.value)}
                                                    className="block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                                >
                                                    <option value="">Seleccione</option>
                                                    {subfamiliasFiltradas.map((s) => (
                                                        <option key={s.id} value={s.id}>
                                                            {s.nombre}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={() => abrirCatalogoRapido('subfamilia')}
                                                    className="px-3 py-2 bg-[#0277bd] text-white rounded-lg hover:bg-[#01579b] shrink-0"
                                                    title="Agregar Sub-Familia"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelClass}>Nombre *</label>
                                            <input
                                                type="text"
                                                placeholder="Nombre del artículo"
                                                value={data.nombre}
                                                onChange={(e) => setData('nombre', e.target.value)}
                                                className={inputClass}
                                            />
                                            {errors.nombre && (
                                                <p className="text-red-500 text-xs mt-1">{errors.nombre}</p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label className={labelClass}>Marca</label>
                                                <input
                                                    type="text"
                                                    placeholder="Marca"
                                                    value={data.marca}
                                                    onChange={(e) => setData('marca', e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Modelo</label>
                                                <input
                                                    type="text"
                                                    placeholder="Modelo"
                                                    value={data.modelo}
                                                    onChange={(e) => setData('modelo', e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelClass}>Unidad</label>
                                            <div className="flex gap-2 mt-1">
                                                <select
                                                    value={data.unidad_metrica_id}
                                                    onChange={(e) =>
                                                        setData('unidad_metrica_id', e.target.value)
                                                    }
                                                    className="block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                                >
                                                    <option value="">Seleccione</option>
                                                    {listaUnidades.map((u) => (
                                                        <option key={u.id} value={u.id}>
                                                            {u.nombre}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={() => abrirCatalogoRapido('unidad')}
                                                    className="px-3 py-2 bg-[#0277bd] text-white rounded-lg hover:bg-[#01579b] shrink-0"
                                                    title="Agregar Unidad"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelClass}>Almacén</label>
                                            <div className="flex gap-2 mt-1">
                                                <select
                                                    value={data.almacen_id}
                                                    onChange={(e) => setData('almacen_id', e.target.value)}
                                                    className="block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                                >
                                                    <option value="">Seleccione</option>
                                                    {listaAlmacenes.map((alm) => (
                                                        <option key={alm.id} value={alm.id}>
                                                            {alm.nombre}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={() => abrirCatalogoRapido('almacen')}
                                                    className="px-3 py-2 bg-[#0277bd] text-white rounded-lg hover:bg-[#01579b] shrink-0"
                                                    title="Agregar Almacén"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelClass}>Ubicación</label>
                                            <div className="flex gap-2 mt-1">
                                                <select
                                                    value={data.ubicacion_id}
                                                    onChange={(e) => setData('ubicacion_id', e.target.value)}
                                                    className="block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                                >
                                                    <option value="">Seleccione</option>
                                                    {listaUbicaciones.map((ub) => (
                                                        <option key={ub.id} value={ub.id}>
                                                            {ub.nombre}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={() => abrirCatalogoRapido('ubicacion')}
                                                    className="px-3 py-2 bg-[#0277bd] text-white rounded-lg hover:bg-[#01579b] shrink-0"
                                                    title="Agregar Ubicación"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelClass}>Tipo Moneda</label>
                                            <select
                                                value={data.tipo_moneda}
                                                onChange={(e) => setData('tipo_moneda', e.target.value)}
                                                className={inputClass}
                                            >
                                                <option value="MXN">MXN - Peso Mexicano</option>
                                                <option value="USD">USD - Dólar Americano</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* COLUMNA DERECHA */}
                                <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                                    <div className={sectionHeaderClass}>
                                        <span className="flex items-center gap-2">
                                            <DollarSign className="w-4 h-4" /> Existencia, Precios e Imagen
                                        </span>
                                    </div>

                                    <div className="p-5 bg-sky-50/40 space-y-3.5">
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <div>
                                                <label className={labelClass}>Existencia</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    placeholder="Existencia"
                                                    value={data.existencia}
                                                    onChange={(e) => setData('existencia', e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>

                                            <div>
                                                <label className={labelClass}>Precio Compra</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    placeholder="Precio Compra"
                                                    value={data.precio_compra}
                                                    onChange={(e) => setData('precio_compra', e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>

                                            <div>
                                                <label className={labelClass}>Precio Venta</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    placeholder="Precio Venta"
                                                    value={data.precio_venta}
                                                    onChange={(e) => setData('precio_venta', e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-sky-200">
                                            {[1, 2, 3, 4, 5].map((num) => (
                                                <div key={num}>
                                                    <label className={labelClass}>Precio {num}</label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        placeholder={`Precio ${num}`}
                                                        value={data[`precio_${num}`]}
                                                        onChange={(e) =>
                                                            setData(`precio_${num}`, e.target.value)
                                                        }
                                                        className={inputClass}
                                                    />
                                                </div>
                                            ))}
                                        </div>

                                        <div className="pt-2 border-t border-sky-200">
                                            <label className={labelClass}>Imagen del Artículo</label>
                                            <div className="mt-1 flex items-center gap-3">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => setData('imagen', e.target.files[0])}
                                                    className="block w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-100 file:text-[#0277bd] hover:file:bg-sky-200"
                                                />
                                                {articuloActual?.imagen_path && (
                                                    <a
                                                        href={`/storage/${articuloActual.imagen_path}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0277bd] hover:underline whitespace-nowrap"
                                                    >
                                                        <ImageIcon className="w-4 h-4" /> Ver imagen
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* BLOQUE PROVEEDORES */}
                            <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                                <div className={sectionHeaderClass}>
                                    <span className="flex items-center gap-2">
                                        <Truck className="w-4 h-4" /> Proveedores
                                    </span>
                                </div>

                                <div className="p-5 bg-sky-50/40 grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {[1, 2, 3].map((num) => (
                                        <div key={num}>
                                            <label className={labelClass}>Proveedor {num}</label>
                                            <select
                                                value={data[`proveedor_${num}_id`]}
                                                onChange={(e) =>
                                                    setData(`proveedor_${num}_id`, e.target.value)
                                                }
                                                className={inputClass}
                                            >
                                                <option value="">Seleccione</option>
                                                {proveedores.map((p) => (
                                                    <option key={p.id} value={p.id}>
                                                        {p.nombre_comercial || p.razon_social}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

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
                            {editandoId ? 'Actualizar Artículo' : 'Guardar Artículo'}
                        </button>
                    </div>
                </form>
            ) : (
                /* ================= LISTADO PRINCIPAL DE INVENTARIO ================= */
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800">
                            Artículos en Inventario ({filtrados.length})
                        </h3>

                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar nombre, marca, modelo o almacén..."
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-[#0277bd] text-white">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Imagen</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Artículo</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">
                                        Categoría / Área
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase">Almacén</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold uppercase">
                                        Existencia
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-bold uppercase">
                                        Precio Venta
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-bold uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginados.length > 0 ? (
                                    paginados.map((art) => (
                                        <tr key={art.id} className="hover:bg-sky-50/50">
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {art.imagen_path ? (
                                                    <img
                                                        src={`/storage/${art.imagen_path}`}
                                                        alt={art.nombre}
                                                        className="w-10 h-10 object-cover rounded border border-gray-200 bg-white"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded bg-sky-100 text-[#0277bd] flex items-center justify-center font-bold text-xs">
                                                        ART
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-bold text-gray-900">{art.nombre}</div>
                                                <div className="text-xs text-gray-500">
                                                    {art.marca || '-'}{' '}
                                                    {art.modelo ? `• Mod: ${art.modelo}` : ''}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-xs">
                                                <span className="px-2 py-0.5 font-bold uppercase rounded bg-amber-100 text-amber-800">
                                                    {art.tipo_articulo || 'general'}
                                                </span>
                                                <div className="text-gray-500 mt-1">
                                                    {art.areaNombre} / {art.familiaNombre}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600">
                                                <div className="font-semibold text-gray-800">
                                                    {art.almacenNombre}
                                                </div>
                                                <div className="text-gray-400">
                                                    {art.ubicacion?.nombre || ''}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap font-bold text-sm text-gray-900">
                                                {Number(art.existencia || 0)}{' '}
                                                <span className="text-xs font-normal text-gray-500">
                                                    {art.unidad_metrica?.nombre || ''}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap text-xs font-bold text-[#0277bd]">
                                                $
                                                {Number(art.precio_venta || 0).toLocaleString('es-MX', {
                                                    minimumFractionDigits: 2,
                                                })}{' '}
                                                {art.tipo_moneda}
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                                                <button
                                                    type="button"
                                                    onClick={() => abrirHistorialCompras(art)}
                                                    className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg"
                                                    title="Historial de Compras"
                                                >
                                                    <History className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => abrirEditar(art)}
                                                    className="p-1.5 text-[#0277bd] hover:bg-sky-50 rounded-lg"
                                                    title="Editar"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        confirm(`¿Eliminar el artículo "${art.nombre}"?`) &&
                                                        destroy(route('inventario.destroy', art.id))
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
                                        <td
                                            colSpan="7"
                                            className="px-4 py-8 text-center text-sm text-gray-400"
                                        >
                                            No hay artículos registrados en esta categoría.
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

            {/* MODAL: HISTORIAL DE COMPRAS DEL ARTÍCULO */}
            {modalHistorialOpen && historialData && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-6 border border-gray-100 max-h-[90vh] flex flex-col">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                    <ShoppingBag className="w-5 h-5 text-[#0277bd]" />
                                    Historial de Compras — {historialData.articulo?.nombre}
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {historialData.articulo?.marca || 'Sin marca'}{' '}
                                    {historialData.articulo?.modelo ? `• Mod: ${historialData.articulo.modelo}` : ''}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalHistorialOpen(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {cargandoHistorial ? (
                            <div className="py-12 text-center text-sm text-gray-500">
                                Cargando historial de órdenes de compra...
                            </div>
                        ) : (
                            <>
                                {/* KPIs del artículo */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                                    <div className="bg-sky-50/70 p-3 rounded-xl border border-sky-100">
                                        <p className="text-[11px] font-bold text-gray-500 uppercase">Existencia Actual</p>
                                        <p className="text-lg font-extrabold text-[#0277bd]">
                                            {historialData.articulo?.existencia ?? 0}
                                        </p>
                                    </div>
                                    <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-100">
                                        <p className="text-[11px] font-bold text-gray-500 uppercase">Unidades Recibidas</p>
                                        <p className="text-lg font-extrabold text-emerald-700">
                                            {historialData.resumen?.unidades_recibidas ?? 0}
                                        </p>
                                    </div>
                                    <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-100">
                                        <p className="text-[11px] font-bold text-gray-500 uppercase">En Tránsito</p>
                                        <p className="text-lg font-extrabold text-amber-700">
                                            {historialData.resumen?.unidades_en_transito ?? 0}
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                                        <p className="text-[11px] font-bold text-gray-500 uppercase">Último Costo Unit.</p>
                                        <p className="text-base font-extrabold text-gray-900">
                                            {formatDinero(
                                                historialData.resumen?.ultimo_precio,
                                                historialData.resumen?.ultima_moneda
                                            )}{' '}
                                            <span className="text-xs font-semibold text-gray-500">
                                                {historialData.resumen?.ultima_moneda}
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                {/* Tabla de movimientos */}
                                <div className="overflow-auto flex-1 border border-gray-200 rounded-xl">
                                    <table className="min-w-full divide-y divide-gray-200 text-xs">
                                        <thead className="bg-[#0277bd] text-white sticky top-0">
                                            <tr>
                                                <th className="px-3 py-2.5 text-left font-bold uppercase">Orden</th>
                                                <th className="px-3 py-2.5 text-left font-bold uppercase">Tipo</th>
                                                <th className="px-3 py-2.5 text-left font-bold uppercase">Fecha</th>
                                                <th className="px-3 py-2.5 text-left font-bold uppercase">Proveedor</th>
                                                <th className="px-3 py-2.5 text-center font-bold uppercase">Cant.</th>
                                                <th className="px-3 py-2.5 text-right font-bold uppercase">P. Unitario</th>
                                                <th className="px-3 py-2.5 text-right font-bold uppercase">Total</th>
                                                <th className="px-3 py-2.5 text-center font-bold uppercase">Estatus</th>
                                                <th className="px-3 py-2.5 text-center font-bold uppercase">PDF</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 bg-white">
                                            {historialData.movimientos && historialData.movimientos.length > 0 ? (
                                                historialData.movimientos.map((m) => (
                                                    <tr key={m.id} className="hover:bg-sky-50/40">
                                                        <td className="px-3 py-2.5 font-bold text-[#0277bd] whitespace-nowrap">
                                                            {m.folio}
                                                        </td>
                                                        <td className="px-3 py-2.5 uppercase whitespace-nowrap">
                                                            <span
                                                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                                    m.tipo === 'internacional'
                                                                        ? 'bg-purple-100 text-purple-800'
                                                                        : 'bg-sky-100 text-sky-800'
                                                                }`}
                                                            >
                                                                {m.tipo === 'internacional' ? 'Intl (USD)' : 'Nac (MXN)'}
                                                            </span>
                                                        </td>
                                                        <td className="px-3 py-2.5 font-mono text-gray-600 whitespace-nowrap">
                                                            {m.fecha}
                                                        </td>
                                                        <td className="px-3 py-2.5 font-semibold text-gray-800">
                                                            {m.proveedor}
                                                        </td>
                                                        <td className="px-3 py-2.5 text-center font-bold">
                                                            {m.cantidad}
                                                        </td>
                                                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                                                            {formatDinero(m.precio_unitario, m.moneda)}
                                                        </td>
                                                        <td className="px-3 py-2.5 text-right font-bold whitespace-nowrap">
                                                            {formatDinero(m.total_linea, m.moneda)}
                                                        </td>
                                                        <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                                            <span
                                                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                                    m.estatus === 'recibida'
                                                                        ? 'bg-emerald-100 text-emerald-800'
                                                                        : m.estatus === 'autorizada'
                                                                        ? 'bg-sky-100 text-sky-800'
                                                                        : m.estatus === 'cancelada'
                                                                        ? 'bg-red-100 text-red-800'
                                                                        : 'bg-amber-100 text-amber-800'
                                                                }`}
                                                            >
                                                                {m.estatus}
                                                            </span>
                                                        </td>
                                                        <td className="px-3 py-2.5 text-center">
                                                            <a
                                                                href={m.pdf_url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                title="Abrir PDF de la Orden"
                                                                className="inline-flex p-1 text-red-600 hover:bg-red-50 rounded"
                                                            >
                                                                <FileText className="w-3.5 h-3.5" />
                                                            </a>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="9" className="px-4 py-8 text-center text-gray-400">
                                                        Este artículo aún no tiene órdenes de compra registradas en esta sucursal.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}

                        <div className="flex justify-end pt-4 mt-3 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={() => setModalHistorialOpen(false)}
                                className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ModalCatalogoRapido
                abierto={!!modalCatalogoTipo}
                tipo={modalCatalogoTipo}
                onClose={() => setModalCatalogoTipo(null)}
                onCreado={handleCatalogoCreado}
                areas={listaAreas}
                familias={listaFamilias}
                almacenes={listaAlmacenes}
                areaIdActual={data.area_id}
                familiaIdActual={data.familia_id}
                almacenIdActual={data.almacen_id}
            />
        </AuthenticatedLayout>
    );
}