import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

const DIAS = [
    { key: 'LUN', label: 'Lunes' },
    { key: 'MAR', label: 'Martes' },
    { key: 'MIE', label: 'Miércoles' },
    { key: 'JUE', label: 'Jueves' },
    { key: 'VIE', label: 'Viernes' },
    { key: 'SAB', label: 'Sábado' },
];

const CATEGORIAS = [
    { key: 'EMPRESA', label: 'Empresa' },
    { key: 'CASA', label: 'Casa' },
    { key: 'APOYO', label: 'Apoyo Especial' },
];

export default function IntendenciaIndex({ actividades = [], usuarios = [], zonas = [] }) {
    const [busqueda, setBusqueda] = useState('');
    const [filtroCategoria, setFiltroCategoria] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);

    const form = useForm({
        responsable_id: '',
        categoria: 'EMPRESA',
        lugar: '',
        zona_trabajo_id: '',
        actividad: '',
        fecha: '',
        dias_semana: ['LUN'],
        hora_inicio: '',
        hora_fin: '',
        herramientas: '',
        observaciones: '',
        prioridad: 'NORMAL',
    });

    const filtradas = actividades.filter((a) => {
        if (filtroCategoria && a.categoria !== filtroCategoria) return false;
        if (!busqueda.trim()) return true;
        const q = busqueda.toLowerCase();
        return (
            (a.actividad || '').toLowerCase().includes(q) ||
            (a.lugar || '').toLowerCase().includes(q) ||
            (a.responsable?.name || '').toLowerCase().includes(q) ||
            (a.herramientas || '').toLowerCase().includes(q)
        );
    });

    const abrirNueva = () => {
        setEditandoId(null);
        form.reset();
        form.setData({
            responsable_id: '',
            categoria: 'EMPRESA',
            lugar: '',
            zona_trabajo_id: '',
            actividad: '',
            fecha: '',
            dias_semana: ['LUN'],
            hora_inicio: '',
            hora_fin: '',
            herramientas: '',
            observaciones: '',
            prioridad: 'NORMAL',
        });
        setModalOpen(true);
    };

    const abrirEditar = (a) => {
        setEditandoId(a.id);
        form.setData({
            responsable_id: a.responsable_id || '',
            categoria: a.categoria || 'EMPRESA',
            lugar: a.lugar || '',
            zona_trabajo_id: a.zona_trabajo_id || '',
            actividad: a.actividad || '',
            fecha: a.fecha ? a.fecha.slice(0, 10) : '',
            dias_semana: Array.isArray(a.dias_semana) ? a.dias_semana : [],
            hora_inicio: a.hora_inicio ? a.hora_inicio.slice(0, 5) : '',
            hora_fin: a.hora_fin ? a.hora_fin.slice(0, 5) : '',
            herramientas: a.herramientas || '',
            observaciones: a.observaciones || '',
            prioridad: a.prioridad || 'NORMAL',
        });
        setModalOpen(true);
    };

    const toggleDia = (diaKey) => {
        const actuales = form.data.dias_semana || [];
        if (actuales.includes(diaKey)) {
            form.setData('dias_semana', actuales.filter((d) => d !== diaKey));
        } else {
            form.setData('dias_semana', [...actuales, diaKey]);
        }
    };

    const guardar = (e) => {
        e.preventDefault();
        if (editandoId) {
            form.put(route('intendencia.update', editandoId), {
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post(route('intendencia.store'), {
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const eliminar = (a) => {
        if (!confirm(`¿Eliminar la actividad "${a.actividad}"?`)) return;
        router.delete(route('intendencia.destroy', a.id));
    };

    const toggleCompletado = (a) => {
        router.patch(route('intendencia.completado', a.id));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Intendencia" />

            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Intendencia</h1>
                        <p className="text-sm text-slate-500">
                            Programación semanal de limpieza, responsables, lugares y herramientas.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Buscar actividad, lugar..."
                            className="rounded-lg border-slate-300 text-sm shadow-sm"
                        />
                        <select
                            value={filtroCategoria}
                            onChange={(e) => setFiltroCategoria(e.target.value)}
                            className="rounded-lg border-slate-300 text-sm shadow-sm"
                        >
                            <option value="">Todas las áreas</option>
                            {CATEGORIAS.map((c) => (
                                <option key={c.key} value={c.key}>
                                    {c.label}
                                </option>
                            ))}
                        </select>
                        <button
                            onClick={abrirNueva}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            + Nueva Actividad
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-blue-700 text-white">
                            <tr>
                                <th className="px-3 py-3 text-left font-semibold">Actividad / Lugar</th>
                                <th className="px-3 py-3 text-center font-semibold">Hora</th>
                                {DIAS.map((d) => (
                                    <th key={d.key} className="px-2 py-3 text-center font-semibold text-xs">
                                        {d.label}
                                    </th>
                                ))}
                                <th className="px-3 py-3 text-left font-semibold">Herramientas / Obs.</th>
                                <th className="px-3 py-3 text-center font-semibold">Estado</th>
                                <th className="px-3 py-3 text-center font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtradas.length === 0 ? (
                                <tr>
                                    <td colSpan={11} className="px-4 py-8 text-center text-slate-400">
                                        No hay actividades registradas en intendencia.
                                    </td>
                                </tr>
                            ) : (
                                filtradas.map((a) => (
                                    <tr key={a.id} className="hover:bg-slate-50">
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                                        a.categoria === 'CASA'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : a.categoria === 'APOYO'
                                                            ? 'bg-purple-100 text-purple-700'
                                                            : 'bg-sky-100 text-sky-700'
                                                    }`}
                                                >
                                                    {a.categoria}
                                                </span>
                                                <button
                                                    onClick={() => abrirEditar(a)}
                                                    className="font-semibold text-blue-700 hover:underline text-left"
                                                >
                                                    {a.actividad}
                                                </button>
                                            </div>
                                            <div className="mt-0.5 text-xs text-slate-500">
                                                {a.lugar || a.zona?.nombre || 'Sin lugar asignado'}
                                                {a.responsable?.name ? ` • ${a.responsable.name}` : ''}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5 text-center text-xs text-slate-600 whitespace-nowrap">
                                            {a.hora_inicio ? a.hora_inicio.slice(0, 5) : '--:--'}
                                            {a.hora_fin ? ` - ${a.hora_fin.slice(0, 5)}` : ''}
                                            {a.fecha ? (
                                                <div className="text-[10px] text-slate-400">
                                                    {a.fecha.slice(0, 10)}
                                                </div>
                                            ) : null}
                                        </td>
                                        {DIAS.map((d) => {
                                            const activo = Array.isArray(a.dias_semana) && a.dias_semana.includes(d.key);
                                            return (
                                                <td key={d.key} className="px-2 py-2.5 text-center">
                                                    {activo ? (
                                                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                                                            ✓
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-300">—</span>
                                                    )}
                                                </td>
                                            );
                                        })}
                                        <td className="px-3 py-2.5 text-xs text-slate-600 max-w-[200px]">
                                            {a.herramientas && (
                                                <p className="font-medium text-slate-700 truncate">
                                                    🧰 {a.herramientas}
                                                </p>
                                            )}
                                            {a.observaciones && (
                                                <p className="text-slate-500 truncate">{a.observaciones}</p>
                                            )}
                                        </td>
                                        <td className="px-3 py-2.5 text-center">
                                            <button
                                                onClick={() => toggleCompletado(a)}
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                                    a.completado
                                                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                        : a.prioridad === 'URGENTE'
                                                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                                        : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                                                }`}
                                            >
                                                {a.completado ? 'LISTO' : a.prioridad === 'URGENTE' ? 'URGENTE' : 'PENDIENTE'}
                                            </button>
                                        </td>
                                        <td className="px-3 py-2.5 text-center whitespace-nowrap space-x-2">
                                            <button
                                                onClick={() => abrirEditar(a)}
                                                className="text-blue-600 hover:underline text-xs font-semibold"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => eliminar(a)}
                                                className="text-red-600 hover:underline text-xs font-semibold"
                                            >
                                                Borrar
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b pb-2">
                            <h2 className="text-lg font-bold text-slate-800">
                                {editandoId ? 'Editar Actividad de Intendencia' : 'Nueva Actividad de Intendencia'}
                            </h2>
                            <button
                                onClick={() => setModalOpen(false)}
                                className="text-slate-400 hover:text-slate-700 text-xl font-bold"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={guardar} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-slate-600">
                                    Actividad *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={form.data.actividad}
                                    onChange={(e) => form.setData('actividad', e.target.value)}
                                    placeholder="Ej. Limpieza de baños, Barrer showroom..."
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Responsable (Usuario)
                                </label>
                                <select
                                    value={form.data.responsable_id}
                                    onChange={(e) => form.setData('responsable_id', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                >
                                    <option value="">Sin asignar</option>
                                    {usuarios.map((u) => (
                                        <option key={u.id} value={u.id}>
                                            {u.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">Área</label>
                                <select
                                    value={form.data.categoria}
                                    onChange={(e) => form.setData('categoria', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                >
                                    {CATEGORIAS.map((c) => (
                                        <option key={c.key} value={c.key}>
                                            {c.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Lugar específico
                                </label>
                                <input
                                    type="text"
                                    value={form.data.lugar}
                                    onChange={(e) => form.setData('lugar', e.target.value)}
                                    placeholder="Ej. Laboratorio, Show Room, Cocina"
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Zona de trabajo (opcional)
                                </label>
                                <select
                                    value={form.data.zona_trabajo_id}
                                    onChange={(e) => form.setData('zona_trabajo_id', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                >
                                    <option value="">Ninguna</option>
                                    {zonas.map((z) => (
                                        <option key={z.id} value={z.id}>
                                            {z.nombre} ({z.tipo_zona})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                                    Días de la semana
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {DIAS.map((d) => {
                                        const marcado = (form.data.dias_semana || []).includes(d.key);
                                        return (
                                            <button
                                                key={d.key}
                                                type="button"
                                                onClick={() => toggleDia(d.key)}
                                                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                                                    marcado
                                                        ? 'border-blue-600 bg-blue-600 text-white'
                                                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                                                }`}
                                            >
                                                {d.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Fecha específica (opcional)
                                </label>
                                <input
                                    type="date"
                                    value={form.data.fecha}
                                    onChange={(e) => form.setData('fecha', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">Horario</label>
                                <div className="mt-1 flex gap-2">
                                    <input
                                        type="time"
                                        value={form.data.hora_inicio}
                                        onChange={(e) => form.setData('hora_inicio', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    />
                                    <input
                                        type="time"
                                        value={form.data.hora_fin}
                                        onChange={(e) => form.setData('hora_fin', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">Prioridad</label>
                                <select
                                    value={form.data.prioridad}
                                    onChange={(e) => form.setData('prioridad', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                >
                                    <option value="NORMAL">NORMAL</option>
                                    <option value="URGENTE">URGENTE</option>
                                </select>
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-slate-600">
                                    Herramientas / Insumos requeridos
                                </label>
                                <textarea
                                    rows={2}
                                    value={form.data.herramientas}
                                    onChange={(e) => form.setData('herramientas', e.target.value)}
                                    placeholder="Ej. Escoba, trapeador, cloro, guantes..."
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-slate-600">
                                    Observaciones / Comentarios
                                </label>
                                <textarea
                                    rows={2}
                                    value={form.data.observaciones}
                                    onChange={(e) => form.setData('observaciones', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div className="md:col-span-2 flex justify-end gap-2 pt-3 border-t">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {form.processing ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}