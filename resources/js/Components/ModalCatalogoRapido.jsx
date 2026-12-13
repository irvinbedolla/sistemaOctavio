import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { router } from '@inertiajs/react';
import { X, Plus } from 'lucide-react';

const CONFIG_CATALOGOS = {
    area: {
        titulo: 'Nueva Área',
        endpoint: '/catalogos/areas',
        propKey: 'areas',
        campoPadre: null,
        tieneClave: false,
    },
    familia: {
        titulo: 'Nueva Familia',
        endpoint: '/catalogos/familias',
        propKey: 'familias',
        campoPadre: 'area_id',
        labelPadre: 'Área *',
        tieneClave: true,
    },
    subfamilia: {
        titulo: 'Nueva Sub-Familia',
        endpoint: '/catalogos/subfamilias',
        propKey: 'subfamilias',
        campoPadre: 'familia_id',
        labelPadre: 'Familia *',
        tieneClave: true,
    },
    unidad: {
        titulo: 'Nueva Unidad Métrica',
        endpoint: '/catalogos/unidades-metricas',
        propKey: 'unidades',
        campoPadre: null,
        tieneAbreviatura: true,
    },
    almacen: {
        titulo: 'Nuevo Almacén',
        endpoint: '/catalogos/almacenes',
        propKey: 'almacenes',
        campoPadre: null,
        tieneClave: true,
    },
    ubicacion: {
        titulo: 'Nueva Ubicación',
        endpoint: '/catalogos/ubicaciones',
        propKey: 'ubicaciones',
        campoPadre: 'almacen_id',
        labelPadre: 'Almacén *',
        tieneClave: true,
    },
};

const sugerirClave = (texto) =>
    (texto || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]/g, '')
        .substring(0, 3)
        .toUpperCase();

export default function ModalCatalogoRapido({
    abierto,
    tipo,
    onClose,
    onCreado,
    areas = [],
    familias = [],
    almacenes = [],
    areaIdActual = '',
    familiaIdActual = '',
    almacenIdActual = '',
}) {
    const [nombre, setNombre] = useState('');
    const [clave, setClave] = useState('');
    const [claveEditadaManual, setClaveEditadaManual] = useState(false);
    const [abreviatura, setAbreviatura] = useState('');
    const [padreId, setPadreId] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    const config = CONFIG_CATALOGOS[tipo] || null;

    useEffect(() => {
        if (!abierto || !tipo) return;
        setNombre('');
        setClave('');
        setClaveEditadaManual(false);
        setAbreviatura('');
        setError('');
        if (tipo === 'familia') setPadreId(areaIdActual || '');
        else if (tipo === 'subfamilia') setPadreId(familiaIdActual || '');
        else if (tipo === 'ubicacion') setPadreId(almacenIdActual || '');
        else setPadreId('');
    }, [abierto, tipo, areaIdActual, familiaIdActual, almacenIdActual]);

    if (!abierto || !config) return null;

    const opcionesPadre =
        tipo === 'familia'
            ? areas
            : tipo === 'subfamilia'
            ? familias
            : tipo === 'ubicacion'
            ? almacenes
            : [];

    const handleNombreChange = (val) => {
        setNombre(val);
        if (config.tieneClave && !claveEditadaManual) {
            setClave(sugerirClave(val));
        }
    };

    const handleGuardar = async (e) => {
        e.preventDefault();
        if (!nombre.trim()) {
            setError('El nombre es obligatorio.');
            return;
        }
        if (config.campoPadre && !padreId) {
            setError('Selecciona el registro padre.');
            return;
        }
        if (config.tieneClave && !clave.trim()) {
            setError('La clave es obligatoria.');
            return;
        }

        setGuardando(true);
        setError('');

        try {
            const payload = { nombre: nombre.trim() };
            if (config.campoPadre) payload[config.campoPadre] = padreId;
            if (config.tieneClave) payload.clave = clave.trim().toUpperCase();
            if (config.tieneAbreviatura) {
                payload.abreviatura =
                    abreviatura.trim() || nombre.trim().slice(0, 4).toUpperCase();
            }

            const res = await axios.post(config.endpoint, payload, {
                headers: { Accept: 'application/json' },
            });

            const creado = res.data?.registro || res.data?.data || res.data;

            if (creado?.id) {
                onCreado(tipo, creado);
                setGuardando(false);
                onClose();
                return;
            }

            router.reload({
                only: [config.propKey],
                preserveState: true,
                preserveScroll: true,
                onSuccess: (page) => {
                    const listaActualizada = page.props?.[config.propKey] || [];
                    const nuevoRegistro =
                        [...listaActualizada]
                            .reverse()
                            .find(
                                (item) =>
                                    item.nombre?.trim().toLowerCase() ===
                                    nombre.trim().toLowerCase()
                            ) || listaActualizada[listaActualizada.length - 1];

                    if (nuevoRegistro?.id) {
                        onCreado(tipo, nuevoRegistro);
                    }
                    setGuardando(false);
                    onClose();
                },
                onError: () => {
                    setGuardando(false);
                    onClose();
                },
            });
        } catch (err) {
            const msg =
                err.response?.data?.message ||
                Object.values(err.response?.data?.errors || {})?.[0]?.[0] ||
                'Error al guardar en el catálogo.';
            setError(msg);
            setGuardando(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-xl border border-sky-200 shadow-xl w-full max-w-md overflow-hidden">
                <div className="bg-[#0277bd] text-white px-4 py-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold uppercase tracking-wide">{config.titulo}</h3>
                    <button type="button" onClick={onClose} className="hover:text-sky-200">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleGuardar} className="p-5 space-y-4">
                    {config.campoPadre && (
                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase">
                                {config.labelPadre}
                            </label>
                            <select
                                value={padreId}
                                onChange={(e) => setPadreId(e.target.value)}
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                            >
                                <option value="">Seleccione...</option>
                                {opcionesPadre.map((op) => (
                                    <option key={op.id} value={op.id}>
                                        {op.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase">
                            Nombre *
                        </label>
                        <input
                            type="text"
                            autoFocus
                            value={nombre}
                            onChange={(e) => handleNombreChange(e.target.value)}
                            placeholder="Escribe el nombre"
                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                        />
                    </div>

                    {config.tieneClave && (
                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase">
                                Clave *
                            </label>
                            <input
                                type="text"
                                value={clave}
                                onChange={(e) => {
                                    setClaveEditadaManual(true);
                                    setClave(e.target.value.toUpperCase());
                                }}
                                placeholder="Ej: NOK"
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm font-mono uppercase focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>
                    )}

                    {config.tieneAbreviatura && (
                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase">
                                Abreviatura
                            </label>
                            <input
                                type="text"
                                value={abreviatura}
                                onChange={(e) => setAbreviatura(e.target.value)}
                                placeholder="Ej: PZA, KG, M"
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                            />
                        </div>
                    )}

                    {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

                    <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={guardando}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] disabled:opacity-50"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            {guardando ? 'Guardando...' : 'Guardar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}