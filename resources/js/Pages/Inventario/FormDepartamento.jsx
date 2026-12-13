import React, { useState, useEffect } from 'react';
import {
    Plus,
    Trash2,
    RefreshCw,
    FileText,
    Upload,
    Building2,
    DollarSign,
    Layers,
    CheckSquare,
    Truck,
} from 'lucide-react';

const DEPARTAMENTOS_DEFAULT = [
    'Dirección',
    'Administración',
    'Recursos Humanos',
    'Contabilidad',
    'Compras Nacionales',
    'Compras Internacionales',
    'Importación',
    'Logística',
    'Mantenimiento',
    'Diseño Gráfico',
    'Intendencia',
    'Display',
    'Rentas',
    'Ventas',
    'Servicio',
    'Capacitación',
    'Técnicos',
    'Transporte',
];

const DEFAULT_SPECS_DEPARTAMENTO = {
    departamento: 'Dirección',
    aplicacion: '',
    serie: '',
    accesorios: '',
    id_producto: '',
    clave_sat: '',
    ubicacion_texto: '',
    dimensiones: [{ wide: '', hight: '', deep: '' }],
    guardar_en: {
        rentas: false,
        ventas: false,
        servicio: false,
    },
    tipo_cambio: 18.5503,
    precio_compra_mn: '',
    precio_venta_mn: '',
    ventas_niveles: { v1: '', v2: '', v3: '', v4: '', v5: '' },
    factura_compra: '',
    nota_remision: '',
};

export default function FormDepartamento({
    data,
    setData,
    areas = [],
    familiasFiltradas = [],
    subfamiliasFiltradas = [],
    ubicaciones = [],
    proveedores = [],
    articuloActual = null,
    abrirCatalogoRapido,
    errors = {},
}) {
    const specs = {
        ...DEFAULT_SPECS_DEPARTAMENTO,
        ...(data.especificaciones || {}),
        guardar_en: {
            ...DEFAULT_SPECS_DEPARTAMENTO.guardar_en,
            ...(data.especificaciones?.guardar_en || {}),
        },
        ventas_niveles: {
            ...DEFAULT_SPECS_DEPARTAMENTO.ventas_niveles,
            ...(data.especificaciones?.ventas_niveles || {}),
        },
        dimensiones:
            Array.isArray(data.especificaciones?.dimensiones) &&
            data.especificaciones.dimensiones.length > 0
                ? data.especificaciones.dimensiones
                : DEFAULT_SPECS_DEPARTAMENTO.dimensiones,
    };

    const updateSpec = (campo, valor) => {
        setData('especificaciones', {
            ...specs,
            [campo]: valor,
        });
    };

    const limpiarTresLetras = (texto) => {
        if (!texto) return '';
        return texto
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9]/g, '')
            .substring(0, 3)
            .toUpperCase();
    };

    const generarConcatenacion = () => {
        const areaObj = areas.find((a) => String(a.id) === String(data.area_id));
        const familiaObj = familiasFiltradas.find((f) => String(f.id) === String(data.familia_id));
        const subfamiliaObj = subfamiliasFiltradas.find(
            (s) => String(s.id) === String(data.subfamilia_id)
        );

        const cDep = limpiarTresLetras(specs.departamento || 'DEP');
        const cArea = limpiarTresLetras(areaObj?.nombre || '');
        const cFam = limpiarTresLetras(familiaObj?.nombre || '');
        const cMarca = limpiarTresLetras(data.marca || '');
        const cModelo = (data.modelo || '').trim().toUpperCase();

        const idGenerado = [cDep, cArea, cFam, cMarca, cModelo].filter(Boolean).join('-');

        const medidasTexto = specs.dimensiones
            .filter((d) => d.wide || d.hight || d.deep)
            .map((d) => `${d.wide || 0} x ${d.hight || 0} x ${d.deep || 0} mts.`)
            .join(' + ');

        const partesNombre = [
            specs.departamento ? `[${specs.departamento}]` : '',
            areaObj?.nombre || '',
            familiaObj?.nombre || '',
            subfamiliaObj?.nombre || '',
            specs.aplicacion || '',
            data.marca ? `Marca: ${data.marca}` : '',
            data.modelo ? `Modelo: ${data.modelo}` : '',
            specs.accesorios ? `Accesorios: ${specs.accesorios}` : '',
            medidasTexto ? `Medidas: ${medidasTexto}` : '',
        ]
            .filter(Boolean)
            .join(' ');

        setData((prev) => ({
            ...prev,
            nombre: partesNombre,
            especificaciones: {
                ...specs,
                id_producto: idGenerado,
            },
        }));
    };

    useEffect(() => {
        if (!articuloActual) {
            generarConcatenacion();
        }
    }, [specs.departamento, data.area_id, data.familia_id, data.subfamilia_id, data.marca, data.modelo]);

    const agregarFilaDimension = () => {
        updateSpec('dimensiones', [...specs.dimensiones, { wide: '', hight: '', deep: '' }]);
    };

    const actualizarDimension = (idx, campo, valor) => {
        const copia = [...specs.dimensiones];
        copia[idx] = { ...copia[idx], [campo]: valor };
        updateSpec('dimensiones', copia);
    };

    const eliminarDimension = (idx) => {
        if (specs.dimensiones.length <= 1) return;
        updateSpec(
            'dimensiones',
            specs.dimensiones.filter((_, i) => i !== idx)
        );
    };

    const handleVentaNivel = (nivel, valor) => {
        const idxNum = nivel.replace('v', '');
        const nuevosNiveles = { ...specs.ventas_niveles, [nivel]: valor };

        setData((prev) => ({
            ...prev,
            [`precio_${idxNum}`]: valor || 0,
            ...(idxNum === '1' ? { precio_venta: valor || prev.precio_venta } : {}),
            especificaciones: {
                ...specs,
                ventas_niveles: nuevosNiveles,
            },
        }));
    };

    const inputClass =
        'block w-full rounded-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]';
    const labelBadgeClass =
        'bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg flex items-center justify-between shrink-0 w-32';
    const sectionHeaderClass =
        'bg-[#0277bd] text-white px-4 py-2 rounded-t-xl font-bold text-xs tracking-wider uppercase flex items-center justify-between';

    return (
        <div className="space-y-6">
            {/* BARRA SUPERIOR: GUARDAR EN + DEPARTAMENTO */}
            <div className="bg-white rounded-xl border border-sky-200 shadow-sm p-3.5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4">
                    <span className="text-xs font-bold text-[#01579b] uppercase flex items-center gap-1.5">
                        <CheckSquare className="w-4 h-4" /> Guardar en:
                    </span>
                    {[
                        { key: 'rentas', label: 'Rentas' },
                        { key: 'ventas', label: 'Ventas' },
                        { key: 'servicio', label: 'Servicio' },
                    ].map((dest) => (
                        <label
                            key={dest.key}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 cursor-pointer"
                        >
                            <input
                                type="checkbox"
                                checked={!!specs.guardar_en[dest.key]}
                                onChange={(e) =>
                                    updateSpec('guardar_en', {
                                        ...specs.guardar_en,
                                        [dest.key]: e.target.checked,
                                    })
                                }
                                className="rounded text-[#0277bd] focus:ring-[#0277bd]"
                            />
                            {dest.label}
                        </label>
                    ))}
                </div>

                {/* Selector de Departamento */}
                <div className="flex items-center w-full sm:w-80">
                    <span className="bg-[#0277bd] text-white text-xs font-bold px-3 py-1.5 rounded-l-lg shrink-0 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" /> Departamento
                    </span>
                    <select
                        value={specs.departamento}
                        onChange={(e) => updateSpec('departamento', e.target.value)}
                        className="block w-full rounded-r-lg border-gray-300 text-xs font-bold text-[#01579b] focus:border-[#0277bd] focus:ring-[#0277bd]"
                    >
                        {DEPARTAMENTOS_DEFAULT.map((dep) => (
                            <option key={dep} value={dep}>
                                {dep}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* GRID PRINCIPAL DE 3 COLUMNAS */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* ================= COLUMNA 1 (4 cols): IDENTIFICACIÓN DEL BIEN ================= */}
                <div className="xl:col-span-4 bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                    <div className={sectionHeaderClass}>
                        <span>Identificación del Bien — {specs.departamento}</span>
                    </div>

                    <div className="p-4 bg-sky-50/40 space-y-2.5">
                        {/* Área */}
                        <div className="flex items-center">
                            <span className={labelBadgeClass}>
                                Área
                                <button
                                    type="button"
                                    onClick={() => abrirCatalogoRapido('area')}
                                    className="bg-white/20 hover:bg-white/30 px-1.5 rounded text-[10px]"
                                    title="Agregar Área"
                                >
                                    +
                                </button>
                            </span>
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
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            >
                                <option value="">Seleccione</option>
                                {areas.map((a) => (
                                    <option key={a.id} value={a.id}>
                                        {a.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Familia */}
                        <div className="flex items-center">
                            <span className={labelBadgeClass}>
                                Familia
                                <button
                                    type="button"
                                    onClick={() => abrirCatalogoRapido('familia')}
                                    className="bg-white/20 hover:bg-white/30 px-1.5 rounded text-[10px]"
                                    title="Agregar Familia"
                                >
                                    +
                                </button>
                            </span>
                            <select
                                value={data.familia_id}
                                onChange={(e) =>
                                    setData((prev) => ({
                                        ...prev,
                                        familia_id: e.target.value,
                                        subfamilia_id: '',
                                    }))
                                }
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            >
                                <option value="">Seleccione</option>
                                {familiasFiltradas.map((f) => (
                                    <option key={f.id} value={f.id}>
                                        {f.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Sub Familia */}
                        <div className="flex items-center">
                            <span className={labelBadgeClass}>
                                Sub Familia
                                <button
                                    type="button"
                                    onClick={() => abrirCatalogoRapido('subfamilia')}
                                    className="bg-white/20 hover:bg-white/30 px-1.5 rounded text-[10px]"
                                    title="Agregar Sub-Familia"
                                >
                                    +
                                </button>
                            </span>
                            <select
                                value={data.subfamilia_id}
                                onChange={(e) => setData('subfamilia_id', e.target.value)}
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            >
                                <option value="">Seleccione</option>
                                {subfamiliasFiltradas.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Aplicación */}
                        <div className="flex items-center">
                            <span className={labelBadgeClass}>Aplicación</span>
                            <input
                                type="text"
                                placeholder="Ej: 2 credenzas 1 lateral y 1 trasera"
                                value={specs.aplicacion}
                                onChange={(e) => updateSpec('aplicacion', e.target.value)}
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>

                        {/* Marca */}
                        <div className="flex items-center">
                            <span className={labelBadgeClass}>Marca</span>
                            <input
                                type="text"
                                placeholder="Ej: Gytsa / HP / Dell"
                                value={data.marca}
                                onChange={(e) => setData('marca', e.target.value)}
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>

                        {/* Modelo */}
                        <div className="flex items-center">
                            <span className={labelBadgeClass}>Modelo</span>
                            <input
                                type="text"
                                placeholder="Ej: Desk + Credenzas 12mm"
                                value={data.modelo}
                                onChange={(e) => setData('modelo', e.target.value)}
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>

                        {/* Serie */}
                        <div className="flex items-center">
                            <span className={labelBadgeClass}>Serie</span>
                            <input
                                type="text"
                                placeholder="N/A o número de serie"
                                value={specs.serie}
                                onChange={(e) => updateSpec('serie', e.target.value)}
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>

                        {/* Accesorios */}
                        <div className="flex items-start">
                            <span className={`${labelBadgeClass} py-2.5`}>Accesorios</span>
                            <textarea
                                rows={3}
                                placeholder="Ej: 4 bases tubulares en color aluminio, 1.5 x 0.9 x 0.75 mts."
                                value={specs.accesorios}
                                onChange={(e) => updateSpec('accesorios', e.target.value)}
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>

                        {/* Producto Concatenado */}
                        <div className="pt-2 border-t border-sky-200 space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#01579b] uppercase">
                                    Producto (Descripción Completa) *
                                </span>
                                <button
                                    type="button"
                                    onClick={generarConcatenacion}
                                    className="inline-flex items-center gap-1 bg-[#f59e0b] hover:bg-[#d97706] text-white text-[11px] font-bold px-3 py-1 rounded-lg shadow-xs"
                                >
                                    <RefreshCw className="w-3 h-3" /> Concatenar
                                </button>
                            </div>
                            <textarea
                                rows={3}
                                placeholder="Descripción completa del bien"
                                value={data.nombre}
                                onChange={(e) => setData('nombre', e.target.value)}
                                className="block w-full rounded-lg border-gray-300 text-xs font-medium focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                            {errors.nombre && (
                                <p className="text-red-500 text-xs">{errors.nombre}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* ================= COLUMNA 2 (3 cols): WIDE / HIGHT / DEEP + IDENTIFICADORES ================= */}
                <div className="xl:col-span-3 bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden flex flex-col">
                    <div className={sectionHeaderClass}>
                        <span>Dimensiones y Ubicación</span>
                    </div>

                    <div className="p-3 bg-sky-50/40 flex-1 flex flex-col justify-between space-y-3">
                        {/* Tabla Wide / Hight / Deep */}
                        <div className="space-y-2">
                            <div className="overflow-hidden rounded-lg border border-sky-200 bg-white">
                                <table className="min-w-full divide-y divide-sky-200 text-xs">
                                    <thead>
                                        <tr className="bg-[#0277bd] text-white">
                                            <th className="px-2 py-1.5 text-center font-bold">
                                                Wide
                                            </th>
                                            <th className="px-2 py-1.5 text-center font-bold">
                                                Hight
                                            </th>
                                            <th className="px-2 py-1.5 text-center font-bold">
                                                Deep
                                            </th>
                                            <th className="w-6"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-sky-100">
                                        {specs.dimensiones.map((dim, idx) => (
                                            <tr key={idx}>
                                                <td className="p-1">
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        placeholder="1.50"
                                                        value={dim.wide}
                                                        onChange={(e) =>
                                                            actualizarDimension(
                                                                idx,
                                                                'wide',
                                                                e.target.value
                                                            )
                                                        }
                                                        className="w-full rounded border-gray-200 text-xs text-center py-1"
                                                    />
                                                </td>
                                                <td className="p-1">
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        placeholder="0.75"
                                                        value={dim.hight}
                                                        onChange={(e) =>
                                                            actualizarDimension(
                                                                idx,
                                                                'hight',
                                                                e.target.value
                                                            )
                                                        }
                                                        className="w-full rounded border-gray-200 text-xs text-center py-1"
                                                    />
                                                </td>
                                                <td className="p-1">
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        placeholder="0.90"
                                                        value={dim.deep}
                                                        onChange={(e) =>
                                                            actualizarDimension(
                                                                idx,
                                                                'deep',
                                                                e.target.value
                                                            )
                                                        }
                                                        className="w-full rounded border-gray-200 text-xs text-center py-1"
                                                    />
                                                </td>
                                                <td className="p-1 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => eliminarDimension(idx)}
                                                        className="text-red-500 hover:text-red-700"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <button
                                type="button"
                                onClick={agregarFilaDimension}
                                className="w-full inline-flex items-center justify-center gap-1 bg-[#0277bd] hover:bg-[#01579b] text-white text-xs font-bold py-1.5 px-2.5 rounded-lg"
                            >
                                <Plus className="w-3.5 h-3.5" /> Agregar medida
                            </button>
                        </div>

                        {/* Campos inferiores columna 2 */}
                        <div className="pt-3 border-t border-sky-200 space-y-2">
                            <div className="flex items-center">
                                <span className="bg-[#01579b] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg shrink-0 w-28">
                                    Id PRODUCTO
                                </span>
                                <input
                                    type="text"
                                    placeholder="DIR-MOB-ESC-GYT"
                                    value={specs.id_producto}
                                    onChange={(e) => updateSpec('id_producto', e.target.value)}
                                    className="block w-full rounded-r-lg border-sky-300 bg-sky-100/70 font-mono font-bold text-xs text-[#01579b]"
                                />
                            </div>

                            <div className="flex items-center">
                                <span className="bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg shrink-0 w-28">
                                    Clave SAT
                                </span>
                                <input
                                    type="text"
                                    placeholder="Clave SAT"
                                    value={specs.clave_sat}
                                    onChange={(e) => updateSpec('clave_sat', e.target.value)}
                                    className="block w-full rounded-r-lg border-gray-300 text-xs"
                                />
                            </div>

                            <div className="flex items-center">
                                <span className="bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg shrink-0 w-28">
                                    Existencia
                                </span>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="1"
                                    value={data.existencia}
                                    onChange={(e) => setData('existencia', e.target.value)}
                                    className="block w-full rounded-r-lg border-gray-300 text-xs text-right font-bold"
                                />
                            </div>

                            <div className="flex items-center">
                                <span className="bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg flex items-center justify-between shrink-0 w-28">
                                    Ubicación
                                    <button
                                        type="button"
                                        onClick={() => abrirCatalogoRapido('ubicacion')}
                                        className="bg-white/20 hover:bg-white/30 px-1.5 rounded text-[10px]"
                                    >
                                        +
                                    </button>
                                </span>
                                <select
                                    value={data.ubicacion_id}
                                    onChange={(e) => setData('ubicacion_id', e.target.value)}
                                    className="block w-full rounded-r-lg border-gray-300 text-xs"
                                >
                                    <option value="">Seleccione</option>
                                    {ubicaciones.map((u) => (
                                        <option key={u.id} value={u.id}>
                                            {u.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center">
                                <span className="bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg shrink-0 w-28">
                                    Coord. Rack
                                </span>
                                <input
                                    type="text"
                                    placeholder="Ej: X16-22, Y1-10, Z1"
                                    value={specs.ubicacion_texto}
                                    onChange={(e) => updateSpec('ubicacion_texto', e.target.value)}
                                    className="block w-full rounded-r-lg border-gray-300 text-xs"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* ================= COLUMNA 3 (5 cols): COSTOS Y PROVEEDORES ================= */}
                <div className="xl:col-span-5 space-y-4">
                    {/* Bloque COSTOS */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <DollarSign className="w-4 h-4" /> Costos y Valores
                            </span>
                        </div>

                        <div className="p-4 bg-sky-50/40 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Izquierda: Tipo de Cambio, Compra, Venta */}
                            <div className="space-y-2.5">
                                <div className="flex items-center">
                                    <span className="bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg shrink-0 w-28">
                                        Tipo de Cambio
                                    </span>
                                    <input
                                        type="number"
                                        step="0.0001"
                                        value={specs.tipo_cambio}
                                        onChange={(e) => updateSpec('tipo_cambio', e.target.value)}
                                        className="block w-full rounded-r-lg border-gray-300 text-xs text-right font-semibold"
                                    />
                                </div>

                                <div className="flex items-center">
                                    <span className="bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg shrink-0 w-28">
                                        COMPRA ($)
                                    </span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="38000.00"
                                        value={data.precio_compra}
                                        onChange={(e) => {
                                            setData('precio_compra', e.target.value);
                                            updateSpec('precio_compra_mn', e.target.value);
                                        }}
                                        className="block w-full rounded-r-lg border-gray-300 text-xs text-right font-bold"
                                    />
                                </div>

                                <div className="flex items-center">
                                    <span className="bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg shrink-0 w-28">
                                        VENTA ($)
                                    </span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="0.00"
                                        value={data.precio_venta}
                                        onChange={(e) => {
                                            setData('precio_venta', e.target.value);
                                            updateSpec('precio_venta_mn', e.target.value);
                                        }}
                                        className="block w-full rounded-r-lg border-gray-300 text-xs text-right font-bold text-[#0277bd]"
                                    />
                                </div>
                            </div>

                            {/* Derecha: VENTA 1 a VENTA 5 */}
                            <div className="space-y-1.5">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <div key={n} className="flex items-center">
                                        <span className="bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1 rounded-l-lg shrink-0 w-24">
                                            VENTA {n}
                                        </span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            placeholder={`Venta ${n}`}
                                            value={specs.ventas_niveles[`v${n}`]}
                                            onChange={(e) =>
                                                handleVentaNivel(`v${n}`, e.target.value)
                                            }
                                            className="block w-full rounded-r-lg border-gray-300 text-xs text-right py-1 font-semibold"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Bloque PROVEEDORES */}
                    <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                        <div className={sectionHeaderClass}>
                            <span className="flex items-center gap-2">
                                <Truck className="w-4 h-4" /> Proveedores y Comprobantes
                            </span>
                        </div>

                        <div className="p-4 bg-sky-50/40 space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                    <label className="text-[11px] font-bold text-slate-700 uppercase">
                                        Factura de Compra
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Factura de Compra"
                                        value={specs.factura_compra}
                                        onChange={(e) =>
                                            updateSpec('factura_compra', e.target.value)
                                        }
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className="text-[11px] font-bold text-slate-700 uppercase">
                                        Nota de Remisión
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Nota de Remisión"
                                        value={specs.nota_remision}
                                        onChange={(e) =>
                                            updateSpec('nota_remision', e.target.value)
                                        }
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            {[1, 2, 3].map((num) => (
                                <div key={num} className="flex items-center">
                                    <span className="bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg shrink-0 w-28">
                                        Proveedor {num}
                                    </span>
                                    <select
                                        value={data[`proveedor_${num}_id`]}
                                        onChange={(e) =>
                                            setData(`proveedor_${num}_id`, e.target.value)
                                        }
                                        className="block w-full rounded-r-lg border-gray-300 text-xs"
                                    >
                                        <option value="">Seleccione proveedor</option>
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
                </div>
            </div>

            {/* ================= BLOQUE INFERIOR: 3 ARCHIVOS (SIN PACKING LIST) ================= */}
            <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                <div className={sectionHeaderClass}>
                    <span className="flex items-center gap-2">
                        <Layers className="w-4 h-4" /> Documentación del Bien (PDF o Imagen)
                    </span>
                </div>

                <div className="p-4 bg-sky-50/40 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        {
                            label: 'Imagen',
                            inputKey: 'imagen',
                            existingPath: articuloActual?.imagen_path,
                        },
                        {
                            label: 'Especificaciones Técnicas',
                            inputKey: 'archivo_especificaciones',
                            existingPath:
                                articuloActual?.especificaciones?.especificaciones_tecnicas_path,
                        },
                        {
                            label: 'Diagrama',
                            inputKey: 'archivo_diagrama',
                            existingPath: articuloActual?.especificaciones?.diagrama_path,
                        },
                    ].map((doc) => (
                        <div
                            key={doc.inputKey}
                            className="bg-white p-3 rounded-lg border border-sky-200 space-y-2"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                                    {doc.label}
                                </span>
                                {doc.existingPath && (
                                    <a
                                        href={`/storage/${doc.existingPath}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0277bd] hover:underline"
                                    >
                                        <FileText className="w-3.5 h-3.5" /> Ver actual
                                    </a>
                                )}
                            </div>

                            <label className="flex items-center justify-center gap-1.5 px-3 py-2 border border-dashed border-sky-300 rounded-lg text-xs text-[#0277bd] font-semibold hover:bg-sky-50 cursor-pointer">
                                <Upload className="w-3.5 h-3.5" />
                                <span className="truncate">
                                    {data[doc.inputKey]?.name || 'Subir PDF / Imagen'}
                                </span>
                                <input
                                    type="file"
                                    accept="image/*,application/pdf"
                                    onChange={(e) => setData(doc.inputKey, e.target.files[0])}
                                    className="hidden"
                                />
                            </label>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}