import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

const ESTADOS = ['NORMAL', 'URGENTE', 'PENDIENTE', 'EN PROCESO', 'EJECUTADO', 'PROGRAMADO'];

const COLOR_ESTADO = {
    NORMAL: 'bg-slate-100 text-slate-800',
    URGENTE: 'bg-red-100 text-red-700',
    PENDIENTE: 'bg-orange-100 text-orange-700',
    'EN PROCESO': 'bg-blue-100 text-blue-700',
    EJECUTADO: 'bg-green-100 text-green-700',
    PROGRAMADO: 'bg-fuchsia-100 text-fuchsia-700',
};

export default function MantenimientoIndex({
    mantenimientos = [],
    zonas = [],
    actividades: actividadesIniciales = [],
    empleados = [],
}) {
    const [busqueda, setBusqueda] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [actividades, setActividades] = useState(actividadesIniciales);
    const [nuevaActividad, setNuevaActividad] = useState('');
    const [mostrarAddActividad, setMostrarAddActividad] = useState(false);

    const form = useForm({
        titulo: '',
        empleado_id: '',
        realizo: '',
        zona_trabajo_id: '',
        actividad_id: '',
        especificar: '',
        diagnostico: '',
        fecha_inicio: '',
        hora_inicio: '',
        fecha_fin: '',
        hora_fin: '',
        autorizo: '',
        superviso: '',
        estado: 'NORMAL',
        revisado: '',
        material: '',
        nota: '',
    });

    const filtrados = mantenimientos.filter((m) => {
        if (!busqueda.trim()) return true;
        const q = busqueda.toLowerCase();
        return (
            (m.titulo || '').toLowerCase().includes(q) ||
            (m.especificar || '').toLowerCase().includes(q) ||
            (m.autorizo || '').toLowerCase().includes(q) ||
            (m.estado || '').toLowerCase().includes(q) ||
            (m.zona?.nombre || '').toLowerCase().includes(q) ||
            (m.actividad?.nombre || '').toLowerCase().includes(q)
        );
    });

    const abrirNuevo = () => {
        setEditandoId(null);
        form.reset();
        form.setData('estado', 'NORMAL');
        setModalOpen(true);
    };

    const abrirEditar = (m) => {
        setEditandoId(m.id);
        form.setData({
            titulo: m.titulo || '',
            empleado_id: m.empleado_id || '',
            realizo: m.realizo || '',
            zona_trabajo_id: m.zona_trabajo_id || '',
            actividad_id: m.actividad_id || '',
            especificar: m.especificar || '',
            diagnostico: m.diagnostico || '',
            fecha_inicio: m.fecha_inicio ? m.fecha_inicio.slice(0, 10) : '',
            hora_inicio: m.hora_inicio ? m.hora_inicio.slice(0, 5) : '',
            fecha_fin: m.fecha_fin ? m.fecha_fin.slice(0, 10) : '',
            hora_fin: m.hora_fin ? m.hora_fin.slice(0, 5) : '',
            autorizo: m.autorizo || '',
            superviso: m.superviso || '',
            estado: m.estado || 'NORMAL',
            revisado: m.revisado || '',
            material: m.material || '',
            nota: m.nota || '',
        });
        setModalOpen(true);
    };

    const guardar = (e) => {
        e.preventDefault();
        if (editandoId) {
            form.put(route('mantenimiento.update', editandoId), {
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post(route('mantenimiento.store'), {
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const eliminar = (m) => {
        if (!confirm('¿Eliminar este registro de mantenimiento?')) return;
        router.delete(route('mantenimiento.destroy', m.id));
    };

    const toggleValidar = (m) => {
        router.patch(route('mantenimiento.validar', m.id));
    };

    const agregarActividad = async () => {
        if (!nuevaActividad.trim()) return;
        try {
            const res = await window.axios.post(route('mantenimiento.actividades.store'), {
                nombre: nuevaActividad.trim(),
            });
            const creada = res.data;
            setActividades((prev) => [...prev, creada]);
            form.setData('actividad_id', creada.id);
            setNuevaActividad('');
            setMostrarAddActividad(false);
        } catch {
            alert('No se pudo agregar la actividad.');
        }
    };

    const borrarActividadSeleccionada = async () => {
        if (!form.data.actividad_id) return;
        if (!confirm('¿Eliminar la actividad seleccionada del catálogo?')) return;
        try {
            await window.axios.delete(
                route('mantenimiento.actividades.destroy', form.data.actividad_id)
            );
            setActividades((prev) => prev.filter((a) => String(a.id) !== String(form.data.actividad_id)));
            form.setData('actividad_id', '');
        } catch {
            alert('No se pudo eliminar la actividad.');
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Mantenimiento" />

            <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Mantenimiento</h1>
                        <p className="text-sm text-slate-500">
                            Control de actividades, estados y validación por zona de trabajo.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Buscar..."
                            className="rounded-lg border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        />
                        <Link
                            href={route('mantenimiento.zonas.index')}
                            className="rounded-lg bg-slate-700 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                        >
                            Zonas de Trabajo
                        </Link>
                        <button
                            onClick={abrirNuevo}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            + Agregar
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-blue-700 text-white">
                            <tr>
                                <th className="px-3 py-3 text-left font-semibold">Solicita</th>
                                <th className="px-3 py-3 text-left font-semibold">Actividad</th>
                                <th className="px-3 py-3 text-left font-semibold">Especificación</th>
                                <th className="px-3 py-3 text-left font-semibold">Zona</th>
                                <th className="px-3 py-3 text-center font-semibold">Inicio</th>
                                <th className="px-3 py-3 text-center font-semibold">Fin</th>
                                <th className="px-3 py-3 text-center font-semibold">Estado</th>
                                <th className="px-3 py-3 text-left font-semibold">Autorizó</th>
                                <th className="px-3 py-3 text-center font-semibold">Validar</th>
                                <th className="px-3 py-3 text-center font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtrados.length === 0 ? (
                                <tr>
                                    <td colSpan={10} className="px-4 py-8 text-center text-slate-400">
                                        No hay registros de mantenimiento.
                                    </td>
                                </tr>
                            ) : (
                                filtrados.map((m) => (
                                    <tr key={m.id} className="hover:bg-slate-50">
                                        <td className="px-3 py-2 text-slate-700">
                                            {m.solicitante?.name || m.solicitante?.nombre || '-'}
                                        </td>
                                        <td className="px-3 py-2 font-semibold text-blue-700">
                                            <button onClick={() => abrirEditar(m)} className="hover:underline text-left">
                                                {m.actividad?.nombre || m.titulo || 'Sin actividad'}
                                            </button>
                                        </td>
                                        <td className="px-3 py-2 text-slate-700 max-w-xs truncate">
                                            {m.especificar || '-'}
                                        </td>
                                        <td className="px-3 py-2 text-slate-700">
                                            {m.zona?.nombre || '-'}
                                        </td>
                                        <td className="px-3 py-2 text-center text-xs text-slate-600 whitespace-nowrap">
                                            {m.fecha_inicio ? m.fecha_inicio.slice(0, 10) : '-'}
                                            {m.hora_inicio ? ` ${m.hora_inicio.slice(0, 5)}` : ''}
                                        </td>
                                        <td className="px-3 py-2 text-center text-xs text-slate-600 whitespace-nowrap">
                                            {m.fecha_fin ? m.fecha_fin.slice(0, 10) : '-'}
                                            {m.hora_fin ? ` ${m.hora_fin.slice(0, 5)}` : ''}
                                        </td>
                                        <td className="px-3 py-2 text-center">
                                            <span
                                                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                                    COLOR_ESTADO[m.estado] || COLOR_ESTADO.NORMAL
                                                }`}
                                            >
                                                {m.estado}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2 text-slate-700">{m.autorizo || '-'}</td>
                                        <td className="px-3 py-2 text-center">
                                            <button
                                                onClick={() => toggleValidar(m)}
                                                className={`rounded px-2.5 py-1 text-xs font-bold ${
                                                    m.validado
                                                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                        : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                                                }`}
                                            >
                                                {m.validado ? 'SI' : 'NO'}
                                            </button>
                                        </td>
                                        <td className="px-3 py-2 text-center whitespace-nowrap space-x-2">
                                            <button
                                                onClick={() => abrirEditar(m)}
                                                className="text-blue-600 hover:underline text-xs font-semibold"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => eliminar(m)}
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
                    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b pb-2">
                            <h2 className="text-lg font-bold text-slate-800">
                                {editandoId ? 'Modificar Mantenimiento' : 'Registrar Mantenimiento'}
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
                                    Título para el calendario
                                </label>
                                <input
                                    type="text"
                                    value={form.data.titulo}
                                    onChange={(e) => form.setData('titulo', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                    placeholder="Título a mostrar en el calendario"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Quién lo solicita
                                </label>
                                <select
                                    value={form.data.empleado_id}
                                    onChange={(e) => form.setData('empleado_id', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                >
                                    <option value="">Seleccione</option>
                                    {empleados.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.name || emp.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Quién lo realizó
                                </label>
                                <input
                                    type="text"
                                    value={form.data.realizo}
                                    onChange={(e) => form.setData('realizo', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Zona de la actividad
                                </label>
                                <select
                                    value={form.data.zona_trabajo_id}
                                    onChange={(e) => form.setData('zona_trabajo_id', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                >
                                    <option value="">Seleccione</option>
                                    {zonas.map((z) => (
                                        <option key={z.id} value={z.id}>
                                            {z.nombre} ({z.tipo_zona})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">Actividad</label>
                                <div className="mt-1 flex gap-1">
                                    <select
                                        value={form.data.actividad_id}
                                        onChange={(e) => form.setData('actividad_id', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    >
                                        <option value="">Seleccione</option>
                                        {actividades.map((a) => (
                                            <option key={a.id} value={a.id}>
                                                {a.nombre}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        type="button"
                                        onClick={() => setMostrarAddActividad((v) => !v)}
                                        className="rounded-lg bg-blue-600 px-3 text-white font-bold hover:bg-blue-700"
                                        title="Agregar actividad"
                                    >
                                        +
                                    </button>
                                    <button
                                        type="button"
                                        onClick={borrarActividadSeleccionada}
                                        className="rounded-lg bg-red-600 px-3 text-white font-bold hover:bg-red-700"
                                        title="Borrar actividad seleccionada"
                                    >
                                        −
                                    </button>
                                </div>
                                {mostrarAddActividad && (
                                    <div className="mt-2 flex gap-1">
                                        <input
                                            type="text"
                                            value={nuevaActividad}
                                            onChange={(e) => setNuevaActividad(e.target.value)}
                                            placeholder="Nueva actividad..."
                                            className="w-full rounded-lg border-slate-300 text-xs"
                                        />
                                        <button
                                            type="button"
                                            onClick={agregarActividad}
                                            className="rounded-lg bg-green-600 px-3 text-xs font-semibold text-white hover:bg-green-700"
                                        >
                                            Guardar
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-slate-600">
                                    Especificación de la actividad
                                </label>
                                <input
                                    type="text"
                                    value={form.data.especificar}
                                    onChange={(e) => form.setData('especificar', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-slate-600">
                                    Diagnóstico de actividad
                                </label>
                                <input
                                    type="text"
                                    value={form.data.diagnostico}
                                    onChange={(e) => form.setData('diagnostico', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Fecha y hora de inicio
                                </label>
                                <div className="mt-1 flex gap-2">
                                    <input
                                        type="date"
                                        value={form.data.fecha_inicio}
                                        onChange={(e) => form.setData('fecha_inicio', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    />
                                    <input
                                        type="time"
                                        value={form.data.hora_inicio}
                                        onChange={(e) => form.setData('hora_inicio', e.target.value)}
                                        className="w-32 rounded-lg border-slate-300 text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Fecha y hora final
                                </label>
                                <div className="mt-1 flex gap-2">
                                    <input
                                        type="date"
                                        value={form.data.fecha_fin}
                                        onChange={(e) => form.setData('fecha_fin', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    />
                                    <input
                                        type="time"
                                        value={form.data.hora_fin}
                                        onChange={(e) => form.setData('hora_fin', e.target.value)}
                                        className="w-32 rounded-lg border-slate-300 text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">
                                    Autorizó a realizar
                                </label>
                                <input
                                    type="text"
                                    value={form.data.autorizo}
                                    onChange={(e) => form.setData('autorizo', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">Supervisó</label>
                                <input
                                    type="text"
                                    value={form.data.superviso}
                                    onChange={(e) => form.setData('superviso', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">Estado</label>
                                <select
                                    value={form.data.estado}
                                    onChange={(e) => form.setData('estado', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                >
                                    {ESTADOS.map((est) => (
                                        <option key={est} value={est}>
                                            {est}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600">Revisado</label>
                                <input
                                    type="text"
                                    value={form.data.revisado}
                                    onChange={(e) => form.setData('revisado', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-slate-600">
                                    Material requerido
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.data.material}
                                    onChange={(e) => form.setData('material', e.target.value)}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-sm"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-slate-600">Notas</label>
                                <textarea
                                    rows={2}
                                    value={form.data.nota}
                                    onChange={(e) => form.setData('nota', e.target.value)}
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