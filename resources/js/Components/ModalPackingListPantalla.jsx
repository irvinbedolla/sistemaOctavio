import React, { useState, useEffect, useMemo } from 'react';
import { X, Printer, Save, RefreshCw, Grid, ClipboardList, Plus, Trash2 } from 'lucide-react';

const crearSeccionesBase = (totalGabinetes = 240, cols = 20, filas = 12, montaje = 'hanging') => {
    const cases = Math.ceil(totalGabinetes / 10);
    const cablesLargos = Math.ceil(cols / 2);

    return [
        {
            titulo: 'DESCRIPCIÓN DE EQUIPO',
            items: [
                { nombre: 'GABINETE', entrada: '', salida: totalGabinetes, existencia: 288, g1: Math.round(totalGabinetes * 0.75), g2: Math.round(totalGabinetes * 0.25), g3: '' },
                { nombre: 'CASE DE GABINETE', entrada: '', salida: cases, existencia: 28, g1: '', g2: '', g3: '' },
                { nombre: 'HANGING POLE', entrada: '', salida: montaje === 'hanging' ? cols + 1 : 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'HANGER', entrada: '', salida: 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'PLACA', entrada: '', salida: totalGabinetes + 33, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'TORNILLO PARA PLACA', entrada: '', salida: (totalGabinetes + 33) * 4, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CABLE CORTO DE SEÑAL', entrada: '', salida: totalGabinetes, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CABLE LOOP DE SEÑAL', entrada: '', salida: cols, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CABLE DE SEÑAL 100 MTS.', entrada: '', salida: cablesLargos + 5, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CABLE CORTO DE CORRIENTE', entrada: '', salida: totalGabinetes, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CABLE LOOP DE CORRIENTE', entrada: '', salida: filas + 1, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CABLE DE CORRIENTE DE 20 MTS.', entrada: '', salida: cablesLargos + 1, existencia: '', g1: '', g2: '', g3: '' },
            ],
        },
        {
            titulo: 'STACKING FRAME',
            items: [
                { nombre: 'STACKING FRAME', entrada: '', salida: montaje === 'stacking' ? cols * 3 : 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'TORNILLOS CON RONDANAS Y TUERCAS PARA STACKING FRAME', entrada: '', salida: montaje === 'stacking' ? cols * 12 : 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CENTRO DE CARGA', entrada: '', salida: 1, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'ACOMETIDA DE 25 MTS UN CERO CON CONECTORES CAMLOCK H - M', entrada: '', salida: 1, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'SENDING CARD MCTRL 600', entrada: '', salida: Math.max(1, Math.ceil(totalGabinetes / 120)), existencia: '', g1: '', g2: '', g3: '' },
            ],
        },
        {
            titulo: 'HANGING BAR (BOOMPERS)',
            items: [
                { nombre: 'HANGING BAR SENCILLO', entrada: '', salida: montaje === 'hanging' ? cols : 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'HANGING BAR DOBLE', entrada: '', salida: 0, existencia: '', g1: '', g2: '', g3: '' },
            ],
        },
        {
            titulo: 'TEMPLETE Y ACCESORIOS',
            items: [
                { nombre: 'TEMPLETE DE 1.22 X 1.22 0.60 MTS.', entrada: '', salida: montaje === 'stacking' ? 5 : 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'ANDAMIO DE 2 X 1 X 1 MTS.', entrada: '', salida: 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'ANDAMIO DE 2 X 1 X 0.5 MTS.', entrada: '', salida: 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'ANDAMIO DE 1 X 1 X 1 MTS.', entrada: '', salida: 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'MONTEN DE ALUMINIO DE 3.00 MTS.', entrada: '', salida: 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'MONTEN DE ALUMINIO DE 2.40 MTS.', entrada: '', salida: 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'MONTEN DE 4 MTS.', entrada: '', salida: 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'MONTEN DE 3.05 MTS.', entrada: '', salida: 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CONTRAPESOS CIRCULARES DE 50 KGS.', entrada: '', salida: montaje === 'stacking' ? 5 : 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CONTRAPESOS BARRA 25 KGS.', entrada: '', salida: 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'STRAPS DE 2" AMARILLO', entrada: '', salida: 0, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'STRAPS DE 1" NEGRO', entrada: '', salida: 10, existencia: '', g1: '', g2: '', g3: '' },
            ],
        },
        {
            titulo: 'REFACCIONES',
            items: [
                { nombre: 'MÓDULOS LED', entrada: '', salida: 2, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'FUENTE DE PODER', entrada: '', salida: 2, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'RECEIVING CARD', entrada: '', salida: 2, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'HUB TARJETA', entrada: '', salida: 2, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'MASCARILLA', entrada: '', salida: 4, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CABLE DE SEÑAL PLANO', entrada: '', salida: 4, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CABLE 5V DE FUENTE A GABINETE', entrada: '', salida: 4, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'LED SMD', entrada: '', salida: 20, existencia: '', g1: '', g2: '', g3: '' },
            ],
        },
        {
            titulo: 'HERRAMIENTA',
            items: [
                { nombre: 'MALETA DE HERRAMIENTA', entrada: '', salida: 1, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'LLAVE ALLEN PARA GABINETE', entrada: '', salida: 2, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'LLAVE ALLEN PARA PLACA', entrada: '', salida: 2, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'DESARMADOR DE GUSANO', entrada: '', salida: 1, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'CAUTÍN', entrada: '', salida: 1, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'SOLDADURA DE ESTAÑO', entrada: '', salida: 1, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'EXTRACTOR DE SOLDADURA', entrada: '', salida: 1, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'TRAPO DE MICRO FIBRA', entrada: '', salida: 1, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'BROCHA DE 4"', entrada: '', salida: 1, existencia: '', g1: '', g2: '', g3: '' },
                { nombre: 'BROCHA DE 2"', entrada: '', salida: 1, existencia: '', g1: '', g2: '', g3: '' },
            ],
        },
    ];
};

export default function ModalPackingListPantalla({
    abierto,
    onClose,
    specsPantalla = {},
    marca = '',
    modelo = '',
    onGuardarPackingList,
}) {
    const cols = Math.max(1, parseInt(specsPantalla.qty_gab_horz) || 20);
    const filas = Math.max(1, parseInt(specsPantalla.qty_gab_vert) || 12);
    const totalGabinetes = cols * filas;

    const [cliente, setCliente] = useState('');
    const [contacto, setContacto] = useState('');
    const [email, setEmail] = useState('');
    const [telefono, setTelefono] = useState('');
    const [celular, setCelular] = useState('');
    const [tipoMontaje, setTipoMontaje] = useState('hanging'); // 'hanging' | 'stacking'
    const [gabsPorLineaSenal, setGabsPorLineaSenal] = useState(30);
    const [secciones, setSecciones] = useState([]);

    useEffect(() => {
        if (!abierto) return;
        const guardado = specsPantalla.packing_list_data;
        if (guardado && Array.isArray(guardado.secciones) && guardado.secciones.length > 0) {
            setCliente(guardado.cliente || '');
            setContacto(guardado.contacto || '');
            setEmail(guardado.email || '');
            setTelefono(guardado.telefono || '');
            setCelular(guardado.celular || '');
            setTipoMontaje(guardado.tipo_montaje || 'hanging');
            setGabsPorLineaSenal(guardado.gabs_por_linea_senal || 30);
            setSecciones(guardado.secciones);
        } else {
            const montajeInicial = (specsPantalla.aplicacion || '').toLowerCase().includes('stack')
                ? 'stacking'
                : 'hanging';
            setTipoMontaje(montajeInicial);
            setSecciones(crearSeccionesBase(totalGabinetes, cols, filas, montajeInicial));
        }
    }, [abierto]);

    const recalcularDesdeFormula = (nuevoMontaje = tipoMontaje) => {
        setSecciones(crearSeccionesBase(totalGabinetes, cols, filas, nuevoMontaje));
    };

    const actualizarCelda = (secIdx, itemIdx, campo, valor) => {
        setSecciones((prev) => {
            const copia = [...prev];
            const items = [...copia[secIdx].items];
            items[itemIdx] = { ...items[itemIdx], [campo]: valor };
            copia[secIdx] = { ...copia[secIdx], items };
            return copia;
        });
    };

    const agregarItemSeccion = (secIdx) => {
        setSecciones((prev) => {
            const copia = [...prev];
            copia[secIdx] = {
                ...copia[secIdx],
                items: [
                    ...copia[secIdx].items,
                    { nombre: '', entrada: '', salida: 1, existencia: '', g1: '', g2: '', g3: '' },
                ],
            };
            return copia;
        });
    };

    const eliminarItemSeccion = (secIdx, itemIdx) => {
        setSecciones((prev) => {
            const copia = [...prev];
            copia[secIdx] = {
                ...copia[secIdx],
                items: copia[secIdx].items.filter((_, idx) => idx !== itemIdx),
            };
            return copia;
        });
    };

    // Calcular grupos de señal (1A, 2A, 3A... / 1B, 2B...) según capacidad de puerto NovaStar
    const gruposSenal = useMemo(() => {
        const colsPorGrupo = Math.max(1, Math.floor(gabsPorLineaSenal / filas) || 2);
        const totalGrupos = Math.ceil(cols / colsPorGrupo);
        const mitad = Math.ceil(totalGrupos / 2);

        return Array.from({ length: totalGrupos }, (_, idx) => {
            const colInicio = idx * colsPorGrupo + 1;
            const colFin = Math.min(cols, (idx + 1) * colsPorGrupo);
            const etiqueta =
                idx < mitad ? `${idx + 1}A` : `${idx - mitad + 1}B`;
            return { colInicio, colFin, etiqueta };
        });
    }, [cols, filas, gabsPorLineaSenal]);

    if (!abierto) return null;

    const anchoGab = parseFloat(specsPantalla.gabinete_ancho_m) || 0.5;
    const altoGab = parseFloat(specsPantalla.gabinete_alto_m) || 1.0;
    const horzMts = +(cols * anchoGab).toFixed(2);
    const vertMts = +(filas * altoGab).toFixed(2);

    const handleGuardar = () => {
        onGuardarPackingList({
            cliente,
            contacto,
            email,
            telefono,
            celular,
            tipo_montaje: tipoMontaje,
            gabs_por_linea_senal: gabsPorLineaSenal,
            secciones,
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 sm:p-4 overflow-y-auto">
            <div className="bg-white rounded-xl border border-sky-300 shadow-2xl w-full max-w-[96vw] max-h-[94vh] flex flex-col overflow-hidden">
                {/* BARRA SUPERIOR */}
                <div className="bg-[#0277bd] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2">
                        <ClipboardList className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-wider">
                            Packing List (Entrada / Salida de Equipo) y Diagrama de Gabinetes
                        </h3>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => recalcularDesdeFormula(tipoMontaje)}
                            className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                            title="Recalcular cantidades base según dimensiones"
                        >
                            <RefreshCw className="w-3.5 h-3.5" /> Recalcular Base
                        </button>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                        >
                            <Printer className="w-3.5 h-3.5" /> Imprimir
                        </button>
                        <button
                            type="button"
                            onClick={handleGuardar}
                            className="inline-flex items-center gap-1 bg-[#f59e0b] hover:bg-[#d97706] text-white text-xs font-bold px-3.5 py-1.5 rounded-lg"
                        >
                            <Save className="w-3.5 h-3.5" /> Guardar Packing List
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1.5 hover:bg-white/20 rounded-lg"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* CUERPO PRINCIPAL DIVIDIDO EN 2 GRANDES COLUMNAS */}
                <div className="p-4 overflow-y-auto grid grid-cols-1 xl:grid-cols-12 gap-5 bg-sky-50/30">
                    {/* ================= IZQUIERDA (7 cols): TABLA PACKING LIST POR SECCIÓN ================= */}
                    <div className="xl:col-span-7 space-y-4">
                        {secciones.map((sec, secIdx) => (
                            <div
                                key={secIdx}
                                className="bg-white rounded-lg border border-sky-200 shadow-xs overflow-hidden"
                            >
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-[11px] border-collapse">
                                        <thead>
                                            <tr className="bg-[#0277bd] text-white">
                                                <th className="px-2 py-1.5 text-center w-16 border-r border-sky-400">
                                                    ENTRADA
                                                </th>
                                                <th className="px-2 py-1.5 text-center w-16 border-r border-sky-400">
                                                    SALIDA
                                                </th>
                                                <th className="px-2 py-1.5 text-center w-20 border-r border-sky-400">
                                                    EXISTENCIA
                                                </th>
                                                <th className="px-3 py-1.5 text-left font-bold uppercase border-r border-sky-400">
                                                    {sec.titulo}
                                                </th>
                                                {secIdx === 0 && (
                                                    <>
                                                        <th className="px-1.5 py-1.5 text-center w-12 border-r border-sky-400">
                                                            G1
                                                        </th>
                                                        <th className="px-1.5 py-1.5 text-center w-12 border-r border-sky-400">
                                                            G2
                                                        </th>
                                                        <th className="px-1.5 py-1.5 text-center w-12 border-r border-sky-400">
                                                            G3
                                                        </th>
                                                    </>
                                                )}
                                                <th className="w-7 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => agregarItemSeccion(secIdx)}
                                                        className="bg-white/20 hover:bg-white/30 rounded px-1 text-white"
                                                        title="Agregar fila"
                                                    >
                                                        +
                                                    </button>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {sec.items.map((item, itemIdx) => (
                                                <tr key={itemIdx} className="hover:bg-sky-50/60">
                                                    <td className="p-0.5 border-r border-gray-200">
                                                        <input
                                                            type="number"
                                                            value={item.entrada}
                                                            onChange={(e) =>
                                                                actualizarCelda(
                                                                    secIdx,
                                                                    itemIdx,
                                                                    'entrada',
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="w-full border-0 text-center text-[11px] py-0.5 focus:ring-1 focus:ring-[#0277bd]"
                                                        />
                                                    </td>
                                                    <td className="p-0.5 border-r border-gray-200 bg-amber-50/40">
                                                        <input
                                                            type="number"
                                                            value={item.salida}
                                                            onChange={(e) =>
                                                                actualizarCelda(
                                                                    secIdx,
                                                                    itemIdx,
                                                                    'salida',
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="w-full border-0 bg-transparent text-center font-bold text-[11px] py-0.5 text-gray-900 focus:ring-1 focus:ring-[#0277bd]"
                                                        />
                                                    </td>
                                                    <td className="p-0.5 border-r border-gray-200">
                                                        <input
                                                            type="number"
                                                            value={item.existencia}
                                                            onChange={(e) =>
                                                                actualizarCelda(
                                                                    secIdx,
                                                                    itemIdx,
                                                                    'existencia',
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="w-full border-0 text-center text-[11px] py-0.5 text-[#0277bd] font-semibold focus:ring-1 focus:ring-[#0277bd]"
                                                        />
                                                    </td>
                                                    <td className="p-0.5 border-r border-gray-200">
                                                        <input
                                                            type="text"
                                                            value={item.nombre}
                                                            onChange={(e) =>
                                                                actualizarCelda(
                                                                    secIdx,
                                                                    itemIdx,
                                                                    'nombre',
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="Descripción del equipo"
                                                            className="w-full border-0 text-[11px] font-medium py-0.5 px-2 focus:ring-1 focus:ring-[#0277bd]"
                                                        />
                                                    </td>
                                                    {secIdx === 0 && (
                                                        <>
                                                            {['g1', 'g2', 'g3'].map((gKey) => (
                                                                <td
                                                                    key={gKey}
                                                                    className="p-0.5 border-r border-gray-200"
                                                                >
                                                                    <input
                                                                        type="text"
                                                                        value={item[gKey]}
                                                                        onChange={(e) =>
                                                                            actualizarCelda(
                                                                                secIdx,
                                                                                itemIdx,
                                                                                gKey,
                                                                                e.target.value
                                                                            )
                                                                        }
                                                                        className="w-full border-0 text-center text-[11px] py-0.5 focus:ring-1 focus:ring-[#0277bd]"
                                                                    />
                                                                </td>
                                                            ))}
                                                        </>
                                                    )}
                                                    <td className="text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                eliminarItemSeccion(secIdx, itemIdx)
                                                            }
                                                            className="text-gray-400 hover:text-red-600"
                                                        >
                                                            <Trash2 className="w-3 h-3 inline" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ================= DERECHA (5 cols): CABECERA TÉCNICA + DIAGRAMAS VISUALES ================= */}
                    <div className="xl:col-span-5 space-y-4">
                        {/* Datos Cliente / Evento */}
                        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            <div>
                                <label className="text-[10px] font-bold text-emerald-900">CLIENTE</label>
                                <input
                                    type="text"
                                    placeholder="Nombre del cliente / producción"
                                    value={cliente}
                                    onChange={(e) => setCliente(e.target.value)}
                                    className="w-full rounded border-emerald-200 text-xs py-1"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-emerald-900">TELÉFONO / CEL.</label>
                                <input
                                    type="text"
                                    placeholder="Teléfono de contacto"
                                    value={telefono}
                                    onChange={(e) => setTelefono(e.target.value)}
                                    className="w-full rounded border-emerald-200 text-xs py-1"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-emerald-900">CONTACTO</label>
                                <input
                                    type="text"
                                    placeholder="Responsable técnico"
                                    value={contacto}
                                    onChange={(e) => setContacto(e.target.value)}
                                    className="w-full rounded border-emerald-200 text-xs py-1"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-emerald-900">EMAIL</label>
                                <input
                                    type="email"
                                    placeholder="correo@cliente.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded border-emerald-200 text-xs py-1"
                                />
                            </div>
                        </div>

                        {/* Tabla Resumen de Pantalla (Marca, Modelo, Tamaño, Gabinetes, Montaje) */}
                        <div className="bg-white rounded-lg border border-sky-300 overflow-hidden text-xs">
                            <div className="grid grid-cols-12 border-b border-sky-200">
                                <div className="col-span-4 bg-[#0277bd] text-white font-bold px-2.5 py-1.5">
                                    MARCA DE PANTALLA
                                </div>
                                <div className="col-span-4 bg-sky-900 text-white font-bold px-2 py-1.5 text-center">
                                    {marca || 'LUXON / LEYARD'}
                                </div>
                                <div className="col-span-4 bg-purple-800 text-white font-bold px-2 py-1.5 text-center">
                                    TAMAÑO DE PANTALLA
                                </div>
                            </div>

                            <div className="grid grid-cols-12 border-b border-sky-200">
                                <div className="col-span-4 bg-[#0277bd] text-white font-bold px-2.5 py-1.5">
                                    MODELO DE PANTALLA
                                </div>
                                <div className="col-span-4 bg-sky-800 text-white font-bold px-2 py-1.5 text-center">
                                    {modelo || specsPantalla.modelo_pantalla_nombre}
                                </div>
                                <div className="col-span-2 bg-purple-700 text-white font-bold px-1 py-1.5 text-center">
                                    HORZ.
                                </div>
                                <div className="col-span-2 bg-purple-700 text-white font-bold px-1 py-1.5 text-center">
                                    VERT.
                                </div>
                            </div>

                            <div className="grid grid-cols-12 border-b border-sky-200">
                                <div className="col-span-4 bg-[#0277bd] text-white font-bold px-2.5 py-1.5">
                                    TAMAÑO DE GABINETE
                                </div>
                                <div className="col-span-2 bg-sky-100 font-bold py-1.5 text-center">
                                    {anchoGab}
                                </div>
                                <div className="col-span-2 bg-sky-100 font-bold py-1.5 text-center border-l border-sky-200">
                                    {altoGab}
                                </div>
                                <div className="col-span-2 bg-purple-100 font-bold text-purple-900 py-1.5 text-center">
                                    {horzMts} m
                                </div>
                                <div className="col-span-2 bg-purple-100 font-bold text-purple-900 py-1.5 text-center border-l border-purple-200">
                                    {vertMts} m
                                </div>
                            </div>

                            <div className="grid grid-cols-12 border-b border-sky-200">
                                <div className="col-span-4 bg-[#0277bd] text-white font-bold px-2.5 py-1.5">
                                    CANT. DE GABINETES
                                </div>
                                <div className="col-span-2 bg-amber-100 font-bold py-1.5 text-center">
                                    {cols}
                                </div>
                                <div className="col-span-2 bg-amber-100 font-bold py-1.5 text-center border-l border-amber-200">
                                    {filas}
                                </div>
                                <div className="col-span-4 bg-purple-900 text-white font-bold py-1.5 text-center">
                                    TOTAL: {totalGabinetes} GAB.
                                </div>
                            </div>

                            {/* Selector TIPO DE MONTAJE */}
                            <div className="grid grid-cols-12 items-center bg-amber-50">
                                <div className="col-span-4 bg-[#f59e0b] text-white font-bold px-2.5 py-2">
                                    TIPO DE MONTAJE
                                </div>
                                <div className="col-span-8 px-3 py-1.5 flex items-center justify-around">
                                    <label className="inline-flex items-center gap-1.5 font-bold text-gray-800 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="tipo_montaje"
                                            checked={tipoMontaje === 'hanging'}
                                            onChange={() => {
                                                setTipoMontaje('hanging');
                                                recalcularDesdeFormula('hanging');
                                            }}
                                            className="text-[#0277bd]"
                                        />
                                        HANGING (Colgado)
                                    </label>
                                    <label className="inline-flex items-center gap-1.5 font-bold text-gray-800 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="tipo_montaje"
                                            checked={tipoMontaje === 'stacking'}
                                            onChange={() => {
                                                setTipoMontaje('stacking');
                                                recalcularDesdeFormula('stacking');
                                            }}
                                            className="text-[#0277bd]"
                                        />
                                        STACKING (Piso)
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* DIAGRAMA 1: DISTRIBUCIÓN DE SEÑAL (1A, 2A, 3A... / 1B, 2B...) */}
                        <div className="bg-white rounded-lg border border-sky-300 p-3 space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#01579b] uppercase flex items-center gap-1.5">
                                    <Grid className="w-4 h-4" /> Diagrama de Señal y Gabinetes ({cols} × {filas})
                                </span>
                                <div className="flex items-center gap-1 text-[10px]">
                                    <span className="font-semibold text-gray-600">Gab/Línea:</span>
                                    <input
                                        type="number"
                                        min="4"
                                        max="120"
                                        value={gabsPorLineaSenal}
                                        onChange={(e) =>
                                            setGabsPorLineaSenal(parseInt(e.target.value) || 30)
                                        }
                                        className="w-14 rounded border-gray-300 text-[11px] text-center py-0.5"
                                    />
                                </div>
                            </div>

                            <div className="overflow-x-auto border border-gray-300 rounded bg-slate-50 p-2">
                                <div
                                    className="grid gap-[1px] bg-gray-600 border border-gray-700 min-w-[360px]"
                                    style={{
                                        gridTemplateColumns: `repeat(${cols}, minmax(14px, 1fr))`,
                                    }}
                                >
                                    {Array.from({ length: filas }).map((_, rIdx) =>
                                        Array.from({ length: cols }).map((__, cIdx) => {
                                            const grupo = gruposSenal.find(
                                                (g) => cIdx + 1 >= g.colInicio && cIdx + 1 <= g.colFin
                                            );
                                            const esPar =
                                                gruposSenal.indexOf(grupo) % 2 === 0;
                                            return (
                                                <div
                                                    key={`${rIdx}-${cIdx}`}
                                                    title={`Fila ${rIdx + 1}, Col ${cIdx + 1} (${grupo?.etiqueta || ''})`}
                                                    className={`h-4 flex items-center justify-center text-[8px] font-bold ${
                                                        esPar
                                                            ? 'bg-sky-300/80 text-sky-950'
                                                            : 'bg-sky-200 text-sky-900'
                                                    }`}
                                                >
                                                    {rIdx === 0 ? cIdx + 1 : ''}
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                {/* Etiquetas de grupos de señal inferiores (1A, 2A, 3A... 1B, 2B...) */}
                                <div
                                    className="grid gap-1 mt-1.5 min-w-[360px]"
                                    style={{
                                        gridTemplateColumns: `repeat(${cols}, minmax(14px, 1fr))`,
                                    }}
                                >
                                    {gruposSenal.map((g, idx) => (
                                        <div
                                            key={idx}
                                            style={{
                                                gridColumn: `${g.colInicio} / ${g.colFin + 1}`,
                                            }}
                                            className="border-t-2 border-sky-700 text-center text-[10px] font-bold text-[#01579b] pt-0.5"
                                        >
                                            {g.etiqueta}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* DIAGRAMA 2: DISTRIBUCIÓN ELÉCTRICA / CIRCUITOS */}
                        <div className="bg-white rounded-lg border border-sky-300 p-3 space-y-2">
                            <span className="block text-xs font-bold text-red-700 uppercase">
                                Diagrama de Circuitos de Corriente ({Math.ceil(cols / 2)} Líneas)
                            </span>
                            <div className="overflow-x-auto border border-gray-300 rounded bg-slate-50 p-2">
                                <div
                                    className="grid gap-[1px] bg-gray-600 border border-gray-700 min-w-[360px]"
                                    style={{
                                        gridTemplateColumns: `repeat(${cols}, minmax(14px, 1fr))`,
                                    }}
                                >
                                    {Array.from({ length: filas }).map((_, rIdx) =>
                                        Array.from({ length: cols }).map((__, cIdx) => (
                                            <div
                                                key={`pwr-${rIdx}-${cIdx}`}
                                                className={`h-3.5 ${
                                                    cIdx % 2 === 0
                                                        ? 'bg-sky-300/70 border-l-2 border-red-600'
                                                        : 'bg-sky-200/80'
                                                }`}
                                            />
                                        ))
                                    )}
                                </div>
                                <div className="flex justify-between text-[10px] font-bold text-red-700 mt-1 px-1">
                                    {Array.from({ length: Math.ceil(cols / 2) }).map((_, i) => (
                                        <span key={i}>C{i + 1}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}