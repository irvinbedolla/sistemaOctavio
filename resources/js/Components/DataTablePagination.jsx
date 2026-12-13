import React, { useState, useEffect, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

export function useClientPagination(items = [], searchFields = [], initialPerPage = 15) {
    const [busqueda, setBusqueda] = useState('');
    const [paginaActual, setPaginaActual] = useState(1);
    const [porPagina, setPorPagina] = useState(initialPerPage);

    useEffect(() => {
        setPaginaActual(1);
    }, [busqueda, porPagina]);

    const filtrados = useMemo(() => {
        if (!busqueda.trim()) return items;
        const term = busqueda.toLowerCase();
        return items.filter((item) =>
            searchFields.some((field) => String(item[field] ?? '').toLowerCase().includes(term))
        );
    }, [items, busqueda, searchFields]);

    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
    const indiceInicio = (paginaActual - 1) * porPagina;
    const paginados = filtrados.slice(indiceInicio, indiceInicio + porPagina);

    return {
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
    };
}

export function TableToolbar({ busqueda, setBusqueda, porPagina, setPorPagina, placeholder = 'Buscar...' }) {
    return (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <select
                value={porPagina}
                onChange={(e) => setPorPagina(Number(e.target.value))}
                className="text-xs rounded-lg border-gray-300 text-gray-600 focus:border-[#0277bd] focus:ring-[#0277bd]"
            >
                <option value={10}>10 por pág.</option>
                <option value={15}>15 por pág.</option>
                <option value={30}>30 por pág.</option>
                <option value={50}>50 por pág.</option>
                <option value={100}>100 por pág.</option>
            </select>

            <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                    type="text"
                    placeholder={placeholder}
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border-gray-300 focus:border-[#0277bd] focus:ring-[#0277bd]"
                />
            </div>
        </div>
    );
}

export function TablePaginationFooter({ totalFiltrados, indiceInicio, porPagina, paginaActual, totalPaginas, setPaginaActual }) {
    if (totalFiltrados === 0) return null;

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-3 border-t border-gray-100 text-xs text-gray-600">
            <div>
                Mostrando <span className="font-bold text-gray-900">{indiceInicio + 1}</span> a{' '}
                <span className="font-bold text-gray-900">{Math.min(indiceInicio + porPagina, totalFiltrados)}</span> de{' '}
                <span className="font-bold text-gray-900">{totalFiltrados}</span> registros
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
    );
}