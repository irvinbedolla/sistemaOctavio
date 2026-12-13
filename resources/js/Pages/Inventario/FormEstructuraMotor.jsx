import React, { useState, useEffect } from 'react';
import {
    Plus,
    Trash2,
    RefreshCw,
    FileText,
    Upload,
    Cog,
    DollarSign,
    Layers,
    CheckSquare,
} from 'lucide-react';

const MOTORES_INICIALES = [
    { equipo: 'MOTOR DE 2 T. CON ACOMETIDA', existencia: '1', qty: 0 },
    {
        equipo: 'MOTOR DE 1 T. Con Acometida de 50 mts., Cadena de 25 Mts., Bolsa de Cadena y Flight cases',
        existencia: '16',
        qty: 0,
    },
    { equipo: 'CONTROLADOR DE 8, con Acometida de 25 Mts.', existencia: '2', qty: 0 },
    { equipo: 'CONTROLADOR DE 4, con Acometida de 25 Mts.', existencia: '2', qty: 0 },
];

const TRUSS_INICIALES = [
    { equipo: 'Truss de 29 x 29 x 300 cms.', existencia: '15', qty: 0 },
    { equipo: 'Truss de 29 x 29 x 100 cms.', existencia: '15', qty: 0 },
    { equipo: 'Dados de 30 x 30 x 30 cms.', existencia: '15', qty: 0 },
    { equipo: 'Placas de 60 x 60 cms.', existencia: '20', qty: 0 },
    { equipo: 'Pivote de Union', existencia: '', qty: 0 },
    { equipo: 'Seguros', existencia: '', qty: 0 },
];

const DEFAULT_SPECS_ESTRUCTURA = {
    aplicacion: '',
    serie: '',
    accesorios: '',
    id_producto: '',
    clave_sat: '',
    ubicacion_texto: '',
    motores: MOTORES_INICIALES,
    truss: TRUSS_INICIALES,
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

export default function FormEstructuraMotor({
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
        ...DEFAULT_SPECS_ESTRUCTURA,
        ...(data.especificaciones || {}),
        guardar_en: {
            ...DEFAULT_SPECS_ESTRUCTURA.guardar_en,
            ...(data.especificaciones?.guardar_en || {}),
        },
        precios_usd: {
            ...DEFAULT_SPECS_ESTRUCTURA.precios_usd,
            ...(data.especificaciones?.precios_usd || {}),
        },
        precios_mn: {
            ...DEFAULT_SPECS_ESTRUCTURA.precios_mn,
            ...(data.especificaciones?.precios_mn || {}),
        },
        motores:
            Array.isArray(data.especificaciones?.motores) &&
            data.especificaciones.motores.length > 0
                ? data.especificaciones.motores
                : DEFAULT_SPECS_ESTRUCTURA.motores,
        truss:
            Array.isArray(data.especificaciones?.truss) &&
            data.especificaciones.truss.length > 0
                ? data.especificaciones.truss
                : DEFAULT_SPECS_ESTRUCTURA.truss,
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

        const cArea = limpiarTresLetras(areaObj?.nombre || 'EST');
        const cFam = limpiarTresLetras(familiaObj?.nombre || '');
        const cSub = limpiarTresLetras(subfamiliaObj?.nombre || '');
        const cMarca = limpiarTresLetras(data.marca || '');
        const cModelo = (data.modelo || '').trim().toUpperCase();

        const idGenerado = [cArea, cFam, cSub, cMarca, cModelo].filter(Boolean).join('-');

        const motoresUsados = specs.motores
            .filter((m) => Number(m.qty) > 0 && m.equipo.trim())
            .map((m) => `${m.qty} ${m.equipo.trim()}`);

        const trussUsados = specs.truss
            .filter((t) => Number(t.qty) > 0 && t.equipo.trim())
            .map((t) => `${t.qty} ${t.equipo.trim()}`);

        const resumenComponentes = [...motoresUsados, ...trussUsados].join(' + ');

        const partesNombre = [
            areaObj?.nombre || 'Estructuras',
            familiaObj?.nombre || '',
            subfamiliaObj?.nombre || '',
            specs.aplicacion || '',
            data.marca ? `Marca: ${data.marca}` : '',
            data.modelo ? `Modelo: ${data.modelo}` : '',
            resumenComponentes ? `(${resumenComponentes})` : '',
            specs.accesorios ? `Incluye accesorios: ${specs.accesorios}` : '',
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

    // Helpers genéricos para tablas MOTORES y TRUSS
    const agregarFilaLista = (grupoKey) => {
        updateSpec(grupoKey, [...specs[grupoKey], { equipo: '', existencia: '', qty: 1 }]);
    };

    const actualizarFilaLista = (grupoKey, idx, campo, valor) => {
        const copia = [...specs[grupoKey]];
        copia[idx] = { ...copia[idx], [campo]: valor };
        updateSpec(grupoKey, copia);
    };

    const eliminarFilaLista = (grupoKey, idx) => {
        if (specs[grupoKey].length <= 1) return;
        updateSpec(
            grupoKey,
            specs[grupoKey].filter((_, i) => i !== idx)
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

    const renderTablaGrupo = (titulo, grupoKey, placeholder, labelBoton) => (
        <div className="bg-white rounded-lg border border-sky-200 overflow-hidden shadow-xs">
            <table className="min-w-full divide-y divide-sky-200 text-xs">
                <thead>
                    <tr className="bg-[#0277bd] text-white">
                        <th className="px-2.5 py-1.5 text-left font-bold uppercase">{titulo}</th>
                        <th className="px-1.5 py-1.5 text-center font-bold w-16">Existencia</th>
                        <th className="px-1.5 py-1.5 text-center font-bold w-14">Qty.</th>
                        <th className="w-6"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-sky-100 bg-white">
                    {specs[grupoKey].map((fila, idx) => (
                        <tr key={idx} className="hover:bg-sky-50/50">
                            <td className="p-1">
                                <input
                                    type="text"
                                    placeholder={placeholder}
                                    value={fila.equipo}
                                    onChange={(e) =>
                                        actualizarFilaLista(grupoKey, idx, 'equipo', e.target.value)
                                    }
                                    className="w-full rounded border-gray-200 text-[11px] px-2 py-1 text-gray-800"
                                />
                            </td>
                            <td className="p-1">
                                <input
                                    type="text"
                                    placeholder="0"
                                    value={fila.existencia}
                                    onChange={(e) =>
                                        actualizarFilaLista(
                                            grupoKey,
                                            idx,
                                            'existencia',
                                            e.target.value
                                        )
                                    }
                                    className="w-full rounded border-gray-200 bg-sky-50/70 text-[11px] text-center px-1 py-1 text-[#0277bd] font-semibold"
                                />
                            </td>
                            <td className="p-1">
                                <input
                                    type="number"
                                    min="0"
                                    value={fila.qty}
                                    onChange={(e) =>
                                        actualizarFilaLista(grupoKey, idx, 'qty', e.target.value)
                                    }
                                    className="w-full rounded border-gray-200 text-[11px] text-center px-1 py-1 text-amber-700 font-bold"
                                />
                            </td>
                            <td className="p-1 text-center">
                                <button
                                    type="button"
                                    onClick={() => eliminarFilaLista(grupoKey, idx)}
                                    className="text-red-500 hover:text-red-700"
                                    title="Eliminar fila"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="p-1.5 bg-sky-50 border-t border-sky-100">
                <button
                    type="button"
                    onClick={() => agregarFilaLista(grupoKey)}
                    className="w-full inline-flex items-center justify-center gap-1 bg-[#0277bd] hover:bg-[#01579b] text-white text-[11px] font-bold py-1.5 px-2.5 rounded-md transition-colors"
                >
                    <Plus className="w-3.5 h-3.5" /> {labelBoton}
                </button>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* GRID PRINCIPAL DE 3 COLUMNAS */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* ================= COLUMNA 1 (4 cols): IDENTIFICACIÓN ESTRUCTURAS Y MOTORES ================= */}
                <div className="xl:col-span-4 bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden">
                    <div className={sectionHeaderClass}>
                        <span className="flex items-center gap-2">
                            <Cog className="w-4 h-4" /> Ficha Técnica — ESTRUCTURAS Y MOTORES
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
                                placeholder="Ej: Para colgar a truss"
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
                                placeholder="Ej: Pitsa / CM Lodestar / ChainMaster"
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
                                placeholder="Ej: 1T. / 2T."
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
                                placeholder="Ej: 001 de 016"
                                value={specs.serie}
                                onChange={(e) => updateSpec('serie', e.target.value)}
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>

                        {/* Accesorios */}
                        <div className="flex items-start">
                            <span className={`${labelBadgeClass} py-2.5`}>Accesorios</span>
                            <textarea
                                rows={2}
                                placeholder="Ej: Chaco, Acometida de 25 Mts., bolsa de cadena y Flight cases"
                                value={specs.accesorios}
                                onChange={(e) => updateSpec('accesorios', e.target.value)}
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>

                        {/* Existencia Total */}
                        <div className="flex items-center">
                            <span className={labelBadgeClass}>Existencia</span>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0"
                                value={data.existencia}
                                onChange={(e) => setData('existencia', e.target.value)}
                                className="block w-full rounded-r-lg border-gray-300 text-xs font-bold focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>

                        {/* Ubicación */}
                        <div className="flex items-center">
                            <span className={labelBadgeClass}>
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
                                <option value="">Seleccione ubicación</option>
                                {ubicaciones.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Coord. Rack */}
                        <div className="flex items-center">
                            <span className={labelBadgeClass}>Coord. Rack</span>
                            <input
                                type="text"
                                placeholder="Ej: X16-22, Y1-10, Z1"
                                value={specs.ubicacion_texto}
                                onChange={(e) => updateSpec('ubicacion_texto', e.target.value)}
                                className="block w-full rounded-r-lg border-gray-300 text-xs focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>

                        {/* Id PRODUCTO */}
                        <div className="flex items-center">
                            <span className="bg-[#01579b] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-l-lg shrink-0 w-32">
                                Id PRODUCTO
                            </span>
                            <input
                                type="text"
                                placeholder="EST-MOT-ELE-PIT-1T"
                                value={specs.id_producto}
                                onChange={(e) => updateSpec('id_producto', e.target.value)}
                                className="block w-full rounded-r-lg border-sky-300 bg-sky-100/70 font-mono font-bold text-xs text-[#01579b] focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>

                        {/* Clave SAT */}
                        <div className="flex items-center">
                            <span className={labelBadgeClass}>Clave SAT</span>
                            <input
                                type="text"
                                placeholder="Clave SAT"
                                value={specs.clave_sat}
                                onChange={(e) => updateSpec('clave_sat', e.target.value)}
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
                                placeholder="Nombre completo concatenado de estructura / motor"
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

                {/* ================= COLUMNA 2 (3 cols): TABLAS DE MOTORES Y TRUSS ================= */}
                <div className="xl:col-span-3 bg-white rounded-xl border border-sky-200 shadow-sm overflow-hidden flex flex-col">
                    <div className={sectionHeaderClass}>
                        <span>Componentes: Motores y Truss</span>
                    </div>

                    <div className="p-3 bg-sky-50/40 flex-1 space-y-3 overflow-y-auto">
                        {renderTablaGrupo(
                            'MOTORES',
                            'motores',
                            'Ej: MOTOR DE 1 T. / CONTROLADOR',
                            'Agregar motor / controlador'
                        )}

                        {renderTablaGrupo(
                            'Truss',
                            'truss',
                            'Ej: Truss de 29 x 29 x 300 cms.',
                            'Agregar tramo / accesorio Truss'
                        )}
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