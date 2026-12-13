import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

export default function Index({ roles = [], permissions = [] }) {
    const [editandoId, setEditandoId] = useState(null);

    // 1. Inicializar el hook pasando el arreglo "roles" y los campos por los que se puede buscar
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

    // Función para marcar o desmarcar un permiso en el array data.permissions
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

    // Seleccionar o deseleccionar todos los permisos de golpe
    const toggleTodos = () => {
        if (data.permissions.length === permissions.length) {
            setData('permissions', []);
        } else {
            setData('permissions', permissions.map((p) => p.name));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editandoId) {
            put(route('roles.update', editandoId), {
                onSuccess: () => cancelarEdicion(),
            });
        } else {
            post(route('roles.store'), {
                onSuccess: () => reset(),
            });
        }
    };

    const cargarParaEditar = (rol) => {
        setEditandoId(rol.id);
        setData({
            name: rol.name,
            permissions: rol.permissions.map((p) => p.name),
        });
    };

    const cancelarEdicion = () => {
        setEditandoId(null);
        reset();
    };

    const eliminarRol = (rol) => {
        if (confirm(`¿Estás seguro de eliminar el rol "${rol.name}"?`)) {
            destroy(route('roles.destroy', rol.id));
        }
    };

    // Agrupar permisos por prefijo (ej: "usuarios.ver" -> grupo "usuarios")
    const permisosAgrupados = permissions.reduce((acc, permiso) => {
        const [modulo] = permiso.name.split('.');
        if (!acc[modulo]) acc[modulo] = [];
        acc[modulo].push(permiso);
        return acc;
    }, {});

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Gestión de Roles y Permisos
                </h2>
            }
        >
            <Head title="Roles y Permisos" />

            <div className="py-8 max-w-7xl mx-auto sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* COLUMNA IZQUIERDA: Formulario Crear / Editar Rol */}
                <div className="bg-white p-6 rounded-lg shadow h-fit">
                    <h3 className="text-lg font-bold mb-4 text-gray-800 border-b pb-2">
                        {editandoId ? 'Editar Rol' : 'Crear Nuevo Rol'}
                    </h3>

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
                                type="submit"
                                disabled={processing}
                                className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {editandoId ? 'Actualizar Rol' : 'Guardar Rol'}
                            </button>

                            {editandoId && (
                                <button
                                    type="button"
                                    onClick={cancelarEdicion}
                                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md font-medium hover:bg-gray-300"
                                >
                                    Cancelar
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* COLUMNA DERECHA: Listado de Roles */}
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
                    {/* 2. Barra superior con título, selector de cantidad por página y buscador */}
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
                                {/* 3. Iterar sobre "paginados" en lugar de "roles" */}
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

                    {/* 4. Pie de paginación con botones Anterior / Siguiente */}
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
        </AuthenticatedLayout>
    );
}