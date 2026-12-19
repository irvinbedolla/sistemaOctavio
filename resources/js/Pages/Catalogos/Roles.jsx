import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Shield, Plus, X } from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

export default function Index({ roles = [], permissions = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);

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
    } = useClientPagination(roles, ['name'], 10);

    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm({
        name: '',
        permissions: [],
    });

    const togglePermiso = (permisoNombre) => {
        if (data.permissions.includes(permisoNombre)) {
            setData(
                'permissions',
                data.permissions.filter((p) => p !== permisoNombre)
            );
        } else {
            setData('permissions', [...data.permissions, permisoNombre]);
        }
    };

    const toggleTodos = () => {
        if (data.permissions.length === permissions.length) {
            setData('permissions', []);
        } else {
            setData('permissions', permissions.map((p) => p.name));
        }
    };

    const abrirNuevo = () => {
        setEditandoId(null);
        reset();
        setModalOpen(true);
    };

    const cerrarModal = () => {
        setModalOpen(false);
        setEditandoId(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editandoId) {
            put(route('roles.update', editandoId), {
                onSuccess: () => cerrarModal(),
            });
        } else {
            post(route('roles.store'), {
                onSuccess: () => cerrarModal(),
            });
        }
    };

    const cargarParaEditar = (rol) => {
        setEditandoId(rol.id);
        setData({
            name: rol.name,
            permissions: rol.permissions.map((p) => p.name),
        });
        setModalOpen(true);
    };

    const eliminarRol = (rol) => {
        if (confirm(`¿Estás seguro de eliminar el rol "${rol.name}"?`)) {
            destroy(route('roles.destroy', rol.id));
        }
    };

    const permisosAgrupados = permissions.reduce((acc, permiso) => {
        const [modulo] = permiso.name.split('.');
        if (!acc[modulo]) acc[modulo] = [];
        acc[modulo].push(permiso);
        return acc;
    }, {});

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Gestión de Roles y Permisos
                    </h2>
                    <button
                        type="button"
                        onClick={abrirNuevo}
                        className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Nuevo Rol</span>
                        <span className="sm:hidden">Nuevo</span>
                    </button>
                </div>
            }
        >
            <Head title="Roles y Permisos" />

            <div className="py-8 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <div className="bg-white p-6 rounded-lg shadow">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b">
                        <h3 className="text-lg font-bold text-gray-800">
                            Roles Configurados ({filtrados.length})
                        </h3>

                        <TableToolbar
                            busqueda={busqueda}
                            setBusqueda={setBusqueda}
                            porPagina={porPagina}
                            setPorPagina={setPorPagina}
                            placeholder="Buscar rol..."
                        />
                    </div>

                    {errors.error && (
                        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
                            {errors.error}
                        </div>
                    )}

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Rol
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Permisos Activos
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        Acciones
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {paginados.length > 0 ? (
                                    paginados.map((rol) => (
                                        <tr key={rol.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                                {rol.name}
                                            </td>
                                            <td className="px-4 py-4 text-sm text-gray-500">
                                                <div className="flex flex-wrap gap-1">
                                                    {rol.permissions.length > 0 ? (
                                                        rol.permissions.map((perm) => (
                                                            <span
                                                                key={perm.id}
                                                                className="px-2 py-0.5 text-xs font-medium rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200"
                                                            >
                                                                {perm.name}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs italic text-gray-400">
                                                            Sin permisos asignados
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                                                <button
                                                    onClick={() => cargarParaEditar(rol)}
                                                    className="text-indigo-600 hover:text-indigo-900"
                                                >
                                                    Editar
                                                </button>
                                                {rol.name !== 'Administrador' && (
                                                    <button
                                                        onClick={() => eliminarRol(rol)}
                                                        className="text-red-600 hover:text-red-900"
                                                    >
                                                        Eliminar
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="px-4 py-8 text-center text-sm text-gray-400">
                                            No se encontraron roles que coincidan con la búsqueda.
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
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <Shield className="w-5 h-5 text-indigo-600" />
                                <h3 className="text-lg font-bold text-gray-800">
                                    {editandoId ? 'Editar Rol' : 'Crear Nuevo Rol'}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={cerrarModal}
                                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Nombre del Rol
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ej: Supervisor de Eventos"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                {errors.name && (
                                    <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                                )}
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Permisos Asignados ({data.permissions.length})
                                    </label>
                                    <button
                                        type="button"
                                        onClick={toggleTodos}
                                        className="text-xs text-indigo-600 hover:underline font-medium"
                                    >
                                        {data.permissions.length === permissions.length
                                            ? 'Desmarcar todos'
                                            : 'Marcar todos'}
                                    </button>
                                </div>

                                <div className="space-y-3 max-h-80 overflow-y-auto border rounded-md p-3 bg-gray-50">
                                    {Object.entries(permisosAgrupados).map(([modulo, lista]) => (
                                        <div key={modulo} className="bg-white p-2.5 rounded border shadow-sm">
                                            <p className="text-xs font-bold uppercase text-gray-500 mb-2 border-b pb-1">
                                                Módulo: {modulo}
                                            </p>
                                            <div className="space-y-1.5">
                                                {lista.map((permiso) => (
                                                    <label
                                                        key={permiso.id}
                                                        className="flex items-center space-x-2 text-sm text-gray-700 cursor-pointer"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={data.permissions.includes(permiso.name)}
                                                            onChange={() => togglePermiso(permiso.name)}
                                                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                        />
                                                        <span>{permiso.name}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={cerrarModal}
                                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md font-medium hover:bg-gray-300"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {editandoId ? 'Actualizar Rol' : 'Guardar Rol'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}