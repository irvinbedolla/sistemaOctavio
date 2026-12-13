import React, { useState, useEffect } from 'react';
import {
    Plus,
    Trash2,
    RefreshCw,
    FileText,
    Upload,
    Lightbulb,
    DollarSign,
    Layers,
    CheckSquare,
} from 'lucide-react';

const DEFAULT_SPECS_ILUMINACION = {
    aplicacion: '',
    serie: '',
    accesorios: '',
    id_producto: '',
    clave_sat: '',
    ubicacion_texto: '',
    modo_tabla: 'pantallas', // 'pantallas' | 'seccion'
    componentes: [{ equipo: '', qty: 1, existencia: '' }],
    guardar_en: {
        rentas: true,
        ventas: false,
        servicio: false,
    },
    factura_compra: '',
    nota_remision: '',
    tipo_cambio: 18.5503,
    porcentaje_escalon: 3,
    fecha_compra: new Date().toISOString().slice(0, 10),
    precio_compra_usd: '',
    porcentaje_utilidad: 42.85,
    porcentaje_renta: 10,
    porcentaje_servicio: 10,
    renta_mn: '',
    servicio_mn: '',
    precios_usd: { p1: '', p2: '', p3: '', p4: '', p5: '' },
    precios_mn: { p1: '', p2: '', p3: '', p4: '', p5: '' },
};

export default function FormIluminacion({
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
    const [preciosBloqueadosManual, setPreciosBloqueadosManual] = useState(false);

    const specs = {
        ...DEFAULT_SPECS_ILUMINACION,
        ...(data.especificaciones || {}),
        guardar_en: {
            ...DEFAULT_SPECS_ILUMINACION.guardar_en,
            ...(data.especificaciones?.guardar_en || {}),
        },
        precios_usd: {
            ...DEFAULT_SPECS_ILUMINACION.precios_usd,
            ...(data.especificaciones?.precios_usd || {}),
        },
        precios_mn: {
            ...DEFAULT_SPECS_ILUMINACION.precios_mn,
            ...(data.especificaciones?.precios_mn || {}),
        },
        componentes:
            Array.isArray(data.especificaciones?.componentes) &&
            data.especificaciones.componentes.length > 0
                ? data.especificaciones.componentes
                : DEFAULT_SPECS_ILUMINACION.componentes,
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

        const cArea = limpiarTresLetras(areaObj?.nombre || 'ILU');
        const cFam = limpiarTresLetras(familiaObj?.nombre || '');
        const cSub = limpiarTresLetras(subfamiliaObj?.nombre || '');
        const cMarca = limpiarTresLetras(data.marca || '');
        const cModelo = (data.modelo || '').trim().toUpperCase();

        const idGenerado = [cArea, cFam, cSub, cMarca, cModelo].filter(Boolean).join('-');

        const partesNombre = [
            areaObj?.nombre || 'Iluminación',
            familiaObj?.nombre || '',
            subfamiliaObj?.nombre || '',
            specs.aplicacion ? `(${specs.aplicacion})` : '',
            data.marca ? `Marca: ${data.marca}` : '',
            data.modelo ? `Modelo: ${data.modelo}` : '',
            specs.accesorios ? `Incluye Accesorios: ${specs.accesorios}` : '',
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
    }, [data.area_id, data.familia_id, data.subfamilia_id, data.marca, data.modelo]);

    const recalcularPreciosSugeridos = (nuevoSpecs = specs) => {
        const costoUsd = parseFloat(nuevoSpecs.precio_compra_usd) || 0;
        const tc = parseFloat(nuevoSpecs.tipo_cambio) || 1;
        const utilidad = parseFloat(nuevoSpecs.porcentaje_utilidad) || 0;
        const escalon = parseFloat(nuevoSpecs.porcentaje_escalon) || 0;
        const pctRenta = parseFloat(nuevoSpecs.porcentaje_renta) || 0;
        const pctServ = parseFloat(nuevoSpecs.porcentaje_servicio) || 0;

        const costoMn = costoUsd * tc;
        const baseUsd = costoUsd * (1 + utilidad / 100);

        const nuevosUsd = {};
        const nuevosMn = {};

        for (let i = 1; i <= 5; i++) {
            const factorNivel = Math.pow(1 + escalon / 100, i - 1);
            const valUsd = baseUsd * factorNivel;
            const valMn = valUsd * tc;

            nuevosUsd[`p${i}`] = costoUsd > 0 ? valUsd.toFixed(2) : '';
            nuevosMn[`p${i}`] = costoUsd > 0 ? valMn.toFixed(2) : '';
        }

        const rentaMn = costoMn > 0 ? ((costoMn * pctRenta) / 100).toFixed(2) : '';
        const servicioMn = costoMn > 0 ? ((costoMn * pctServ) / 100).toFixed(2) : '';

        setData((prev) => ({
            ...prev,
            precio_compra: costoMn > 0 ? costoMn.toFixed(2) : prev.precio_compra,
            precio_venta: nuevosMn.p1 || prev.precio_venta,
            precio_1: nuevosMn.p1 || '',
            precio_2: nuevosMn.p2 || '',
            precio_3: nuevosMn.p3 || '',
            precio_4: nuevosMn.p4 || '',
            precio_5: nuevosMn.p5 || '',
            especificaciones: {
                ...nuevoSpecs,
                renta_mn: rentaMn,
                servicio_mn: servicioMn,
                precios_usd: nuevosUsd,
                precios_mn: nuevosMn,
            },
        }));
    };

    const handleCambioFinanciero = (campo, valor) => {
        const actualizado = { ...specs, [campo]: valor };
        if (!preciosBloqueadosManual) {
            recalcularPreciosSugeridos(actualizado);
        } else {
            updateSpec(campo, valor);
        }
    };

    const handleCambioPrecioManual = (moneda, nivel, valor) => {
        setPreciosBloqueadosManual(true);
        const tc = parseFloat(specs.tipo_cambio) || 1;
        const num = parseFloat(valor);

        const nuevosUsd = { ...specs.precios_usd };
        const nuevosMn = { ...specs.precios_mn };

        if (moneda === 'usd') {
            nuevosUsd[nivel] = valor;
            nuevosMn[nivel] = !isNaN(num) ? (num * tc).toFixed(2) : '';
        } else {
            nuevosMn[nivel] = valor;
            nuevosUsd[nivel] = !isNaN(num) && tc > 0 ? (num / tc).toFixed(2) : '';
        }

        const idxNum = nivel.replace('p', '');

        setData((prev) => ({
            ...prev,
            [`precio_${idxNum}`]: nuevosMn[nivel] || 0,
            ...(idxNum === '1' ? { precio_venta: nuevosMn.p1 || 0 } : {}),
            especificaciones: {
                ...specs,
                precios_usd: nuevosUsd,
                precios_mn: nuevosMn,
            },
        }));
    };

    const agregarFilaComponente = () => {
        updateSpec('componentes', [...specs.componentes, { equipo: '', qty: 1, existencia: '' }]);
    };

    const actualizarFilaComponente = (idx, campo, valor) => {
        const copia = [...specs.componentes];
        copia[idx] = { ...copia[idx], [campo]: valor };
        updateSpec('componentes', copia);
    };

    const eliminarFilaComponente = (idx) => {
        if (specs.componentes.length <= 1) return;
        updateSpec(
            'componentes',
            specs.componentes.filter((_, i) => i !== idx)
        );
    };

    const inputClass =
        'block w-full rounded-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]';
    const labelBadgeClass =
        'bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg flex items-center justify-between shrink-0 w-32';
    const sectionHeaderClass =
        'bg-[#0277bd] text-white px-4 py-2 rounded-t-xl font-bold text-xs tracking-wider uppercase flex items-center justify-between';

    const costoMnCalculado =
        (parseFloat(specs.precio_compra_usd) || 0) * (parseFloat(specs.tipo_cambio) || 1);

    return (
        <div className="space-y-6">
            {/* GRID PRINCIPAL DE 3 COLUMNAS */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* ================= COLUMNA 1 (4 cols): IDENTIFICACIÓN ILUMINACIÓN ================= */}
                <div className="xl:col-span-4 bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                    <div className={sectionHeaderClass}>
                        <span className="flex items-center gap-2">
                            <Lightbulb className="w-4 h-4" /> Ficha Técnica — ILUMINACIÓN
                        </span>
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
                                placeholder="Ej: Colgada a Truss"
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
                                placeholder="Ej: Robe / Chauvet / Martin"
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
                                placeholder="Ej: Pointe / PAR LED"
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
                                placeholder="Ej: 001 al 024"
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
                                placeholder="Ej: Centro de Carga, Cableado, Acometida de 20 mts. En Cam Look y Bommpers"
                                value={specs.accesorios}
                                onChange={(e) => updateSpec('accesorios', e.target.value)}
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>

                        {/* Producto Concatenado Completo + Botón Concatenar */}
                        <div className="pt-2 border-t border-sky-200 space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#01579b] uppercase">
                                    Producto (Nombre Concatenado) *
                                </span>
                                <button
                                    type="button"
                                    onClick={generarConcatenacion}
                                    className="inline-flex items-center gap-1 bg-[#f59e0b] hover:bg-[#d97706] text-white text-[11px] font-bold px-3 py-1 rounded-lg shadow-xs transition-colors"
                                >
                                    <RefreshCw className="w-3 h-3" /> Concatenar
                                </button>
                            </div>
                            <textarea
                                rows={3}
                                placeholder="Nombre completo concatenado del equipo de iluminación"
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

                {/* ================= COLUMNA 2 (3 cols): TABLA PANTALLAS / SECCIÓN + IDENTIFICADORES ================= */}
                <div className="xl:col-span-3 bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-[#0277bd] p-2 flex items-center justify-between gap-1">
                        <div className="flex gap-1">
                            <button
                                type="button"
                                onClick={() => updateSpec('modo_tabla', 'pantallas')}
                                className={`px-3 py-1 rounded text-xs font-bold uppercase transition-colors ${
                                    specs.modo_tabla === 'pantallas'
                                        ? 'bg-[#f59e0b] text-white'
                                        : 'bg-white/15 text-white hover:bg-white/25'
                                }`}
                            >
                                Pantallas
                            </button>
                            <button
                                type="button"
                                onClick={() => updateSpec('modo_tabla', 'seccion')}
                                className={`px-3 py-1 rounded text-xs font-bold uppercase transition-colors ${
                                    specs.modo_tabla === 'seccion'
                                        ? 'bg-[#f59e0b] text-white'
                                        : 'bg-white/15 text-white hover:bg-white/25'
                                }`}
                            >
                                Sección
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={agregarFilaComponente}
                            className="inline-flex items-center gap-1 bg-white text-[#0277bd] hover:bg-sky-50 px-2 py-1 rounded text-[11px] font-bold"
                            title="Agregar fila"
                        >
                            <Plus className="w-3.5 h-3.5" /> Fila
                        </button>
                    </div>

                    <div className="p-3 bg-sky-50/40 flex-1 flex flex-col justify-between space-y-3">
                        <div className="overflow-y-auto">
                            <table className="min-w-full divide-y divide-sky-200 text-xs">
                                <thead>
                                    <tr className="bg-sky-100 text-[#01579b]">
                                        <th className="px-2 py-1.5 text-left font-bold">Equipo</th>
                                        <th className="px-2 py-1.5 text-center font-bold w-16">Qty.</th>
                                        <th className="px-2 py-1.5 text-center font-bold w-20">
                                            Existencia
                                        </th>
                                        <th className="w-6"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-sky-100 bg-white">
                                    {specs.componentes.map((fila, idx) => (
                                        <tr key={idx}>
                                            <td className="p-1">
                                                <input
                                                    type="text"
                                                    placeholder="Ej: PAR LED / LEKOS"
                                                    value={fila.equipo}
                                                    onChange={(e) =>
                                                        actualizarFilaComponente(
                                                            idx,
                                                            'equipo',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-full rounded border-gray-200 text-xs px-2 py-1"
                                                />
                                            </td>
                                            <td className="p-1">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={fila.qty}
                                                    onChange={(e) =>
                                                        actualizarFilaComponente(
                                                            idx,
                                                            'qty',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-full rounded border-gray-200 text-xs text-center px-1 py-1 text-amber-700 font-bold"
                                                />
                                            </td>
                                            <td className="p-1">
                                                <input
                                                    type="text"
                                                    placeholder="Ej: 6 x Lado"
                                                    value={fila.existencia}
                                                    onChange={(e) =>
                                                        actualizarFilaComponente(
                                                            idx,
                                                            'existencia',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-full rounded border-gray-200 text-xs text-center px-1 py-1 text-[#0277bd] font-semibold"
                                                />
                                            </td>
                                            <td className="p-1 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => eliminarFilaComponente(idx)}
                                                    className="text-red-500 hover:text-red-700"
                                                    title="Quitar fila"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Bloque inferior columna 2: Id PRODUCTO, Clave SAT, Existencia, Ubicación */}
                        <div className="pt-3 border-t border-sky-200 space-y-2">
                            <div className="flex items-center">
                                <span className="bg-[#01579b] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg shrink-0 w-28">
                                    Id PRODUCTO
                                </span>
                                <input
                                    type="text"
                                    placeholder="ILU-PAR-LED-..."
                                    value={specs.id_producto}
                                    onChange={(e) => updateSpec('id_producto', e.target.value)}
                                    className="block w-full rounded-r-lg border-sky-300 bg-sky-100/70 font-mono font-bold text-xs text-[#01579b] focus:border-[#0277bd] focus:ring-[#0277bd]"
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
                                    className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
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
                                    placeholder="0"
                                    value={data.existencia}
                                    onChange={(e) => setData('existencia', e.target.value)}
                                    className="block w-full rounded-r-lg border-gray-300 text-xs text-right font-bold focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                            </div>

                            <div className="flex items-center">
                                <span className="bg-[#0277bd] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg flex items-center justify-between shrink-0 w-28">
                                    Ubicación
                                    <button
                                        type="button"
                                        onClick={() => abrirCatalogoRapido('ubicacion')}
                                        className="bg-white/20 hover:bg-white/30 px-1.5 rounded text-[10px]"
                                        title="Agregar Ubicación"
                                    >
                                        +
                                    </button>
                                </span>
                                <select
                                    value={data.ubicacion_id}
                                    onChange={(e) => setData('ubicacion_id', e.target.value)}
                                    className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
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
                                    className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* ================= COLUMNA 3 (5 cols): GUARDAR EN, PROVEEDORES Y PRECIOS ================= */}
                <div className="xl:col-span-5 bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                    <div className={sectionHeaderClass}>
                        <span className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4" /> Operación, Proveedores y Lista de Precios
                        </span>
                    </div>

                    <div className="p-4 bg-sky-50/40 space-y-3">
                        {/* GUARDAR EN: Rentas, Ventas, Servicio */}
                        <div className="bg-white p-2.5 rounded-lg border border-sky-200 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#01579b] uppercase flex items-center gap-1.5">
                                <CheckSquare className="w-4 h-4" /> Guardar en:
                            </span>
                            <div className="flex items-center gap-4">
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
                        </div>

                        {/* Factura y Nota de Remisión */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                                <label className="text-[11px] font-bold text-slate-700 uppercase">
                                    Factura de Compra
                                </label>
                                <input
                                    type="text"
                                    placeholder="Factura de Compra"
                                    value={specs.factura_compra}
                                    onChange={(e) => updateSpec('factura_compra', e.target.value)}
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
                                    onChange={(e) => updateSpec('nota_remision', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Proveedores 1, 2 y 3 */}
                        <div className="space-y-1.5">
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
                                        className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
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

                        {/* PARÁMETROS DE TIPO DE CAMBIO, % ESCALONADO Y FECHA */}
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-sky-200">
                            <div>
                                <label className="text-[10px] font-bold text-[#01579b] uppercase">
                                    T. de C. (MXN)
                                </label>
                                <input
                                    type="number"
                                    step="0.0001"
                                    value={specs.tipo_cambio}
                                    onChange={(e) =>
                                        handleCambioFinanciero('tipo_cambio', e.target.value)
                                    }
                                    className="w-full rounded border-amber-300 bg-amber-50 text-xs font-bold text-right"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-[#01579b] uppercase">
                                    % Escalonado
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={specs.porcentaje_escalon}
                                    onChange={(e) =>
                                        handleCambioFinanciero('porcentaje_escalon', e.target.value)
                                    }
                                    className="w-full rounded border-amber-300 bg-amber-50 text-xs font-bold text-right"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-[#01579b] uppercase">
                                    Fecha
                                </label>
                                <input
                                    type="date"
                                    value={specs.fecha_compra}
                                    onChange={(e) => updateSpec('fecha_compra', e.target.value)}
                                    className="w-full rounded border-gray-300 text-xs"
                                />
                            </div>
                        </div>

                        {/* PRECIO DE COMPRA / REPOSICIÓN (USD Y M.N.) */}
                        <div className="bg-white rounded-lg border border-sky-200 overflow-hidden">
                            <div className="bg-[#0277bd] text-white text-[11px] font-bold px-3 py-1 flex items-center justify-between">
                                <span>Precio de Compra / Reposición</span>
                                {preciosBloqueadosManual && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPreciosBloqueadosManual(false);
                                            recalcularPreciosSugeridos(specs);
                                        }}
                                        className="text-[10px] bg-amber-500 hover:bg-amber-600 text-white px-2 py-0.5 rounded"
                                    >
                                        Recalcular sugeridos
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-2 p-2.5">
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500">USD ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="1200.00"
                                        value={specs.precio_compra_usd}
                                        onChange={(e) =>
                                            handleCambioFinanciero('precio_compra_usd', e.target.value)
                                        }
                                        className="w-full rounded border-gray-300 text-xs font-bold text-right"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500">M.N. ($)</label>
                                    <input
                                        type="text"
                                        readOnly
                                        value={
                                            costoMnCalculado > 0
                                                ? costoMnCalculado.toLocaleString('es-MX', {
                                                      minimumFractionDigits: 2,
                                                      maximumFractionDigits: 2,
                                                  })
                                                : '0.00'
                                        }
                                        className="w-full rounded border-gray-200 bg-gray-100 text-xs font-bold text-right text-gray-700"
                                    />
                                </div>
                            </div>

                            {/* PORCENTAJE UTILIDAD, RENTA Y SERVICIO */}
                            <div className="grid grid-cols-3 gap-2 px-2.5 pb-2.5 border-t border-sky-100 pt-2">
                                <div>
                                    <label className="text-[10px] font-bold text-[#01579b]">
                                        % Utilidad
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={specs.porcentaje_utilidad}
                                        onChange={(e) =>
                                            handleCambioFinanciero(
                                                'porcentaje_utilidad',
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded border-gray-300 text-xs text-right font-semibold"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-[#01579b]">
                                        P. de Renta (%)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={specs.porcentaje_renta}
                                        onChange={(e) =>
                                            handleCambioFinanciero('porcentaje_renta', e.target.value)
                                        }
                                        className="w-full rounded border-gray-300 text-xs text-right font-semibold"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-[#01579b]">
                                        P. de Serv. (%)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={specs.porcentaje_servicio}
                                        onChange={(e) =>
                                            handleCambioFinanciero(
                                                'porcentaje_servicio',
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded border-gray-300 text-xs text-right font-semibold"
                                    />
                                </div>
                            </div>

                            {/* TABLA PRECIO 1 AL 5 (USD / M.N.) */}
                            <table className="min-w-full divide-y divide-sky-200 text-xs">
                                <thead className="bg-[#0277bd] text-white">
                                    <tr>
                                        <th className="px-2 py-1 text-left">Nivel</th>
                                        <th className="px-2 py-1 text-right">Venta USD</th>
                                        <th className="px-2 py-1 text-right">Venta M.N.</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-sky-100">
                                    {[1, 2, 3, 4, 5].map((n) => (
                                        <tr key={n}>
                                            <td className="px-2 py-1 font-bold text-[#01579b] bg-sky-50">
                                                PRECIO {n}
                                            </td>
                                            <td className="p-1">
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={specs.precios_usd[`p${n}`]}
                                                    onChange={(e) =>
                                                        handleCambioPrecioManual(
                                                            'usd',
                                                            `p${n}`,
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-full rounded border-gray-200 text-xs text-right py-0.5 px-1.5 font-semibold"
                                                />
                                            </td>
                                            <td className="p-1">
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={specs.precios_mn[`p${n}`]}
                                                    onChange={(e) =>
                                                        handleCambioPrecioManual(
                                                            'mn',
                                                            `p${n}`,
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-full rounded border-gray-200 text-xs text-right py-0.5 px-1.5 font-bold text-[#0277bd]"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Renta M.N. y Servicio M.N. */}
                            <div className="grid grid-cols-2 gap-2 p-2.5 bg-sky-50 border-t border-sky-200">
                                <div>
                                    <label className="text-[10px] font-bold text-[#01579b]">
                                        Renta M.N. ($)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={specs.renta_mn}
                                        onChange={(e) => updateSpec('renta_mn', e.target.value)}
                                        className="w-full rounded border-gray-300 text-xs text-right font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-[#01579b]">
                                        Servicio M.N. ($)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={specs.servicio_mn}
                                        onChange={(e) => updateSpec('servicio_mn', e.target.value)}
                                        className="w-full rounded border-gray-300 text-xs text-right font-bold"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= BLOQUE INFERIOR: 4 ARCHIVOS ADJUNTOS (PDF O IMAGEN) ================= */}
            <div className="bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                <div className={sectionHeaderClass}>
                    <span className="flex items-center gap-2">
                        <Layers className="w-4 h-4" /> Documentación y Archivos Técnicos (PDF o Imagen)
                    </span>
                </div>

                <div className="p-4 bg-sky-50/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                        {
                            label: 'Packing List',
                            inputKey: 'archivo_packing_list',
                            existingPath: articuloActual?.especificaciones?.packing_list_path,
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