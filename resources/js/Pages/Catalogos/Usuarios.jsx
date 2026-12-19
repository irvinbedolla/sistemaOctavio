import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { UserPlus, Pencil, Trash2, Shield, Store, X } from 'lucide-react';
import {
    useClientPagination,
    TableToolbar,
    TablePaginationFooter,
} from '@/Components/DataTablePagination';

export default function Index({ usuarios = [], roles = [], sucursales = [] }) {
    const { auth } = usePage().props;
    const [modalOpen, setModalOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);

    // 1. Aplanar rol y sucursal para que el buscador filtre por ambos
    const usuariosProcesados = useMemo(
        () =>
            usuarios.map((u) => ({
                ...u,
                roleName: u.roles?.[0]?.name || 'Sin rol',
                sucursalName: u.sucursal?.nombre || 'Global (Todas)',
            })),
        [usuarios]
    );

    // 2. Inicializar paginación y búsqueda por nombre, email, rol y sucursal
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
    } = useClientPagination(
        usuariosProcesados,
        ['name', 'email', 'roleName', 'sucursalName'],
        15
    );

    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: roles[0] || '',
        sucursal_id: '',
    });

    const abrirNuevo = () => {
        setEditandoId(null);
        reset();
        setData({
            name: '',
            email: '',
            password: '',
            password_confirmation: '',
            role: roles[0] || '',
            sucursal_id: '',
        });
        setModalOpen(true);
    };

    const cerrarModal = () => {
        setModalOpen(false);
        setEditandoId(null);
        reset();
        setData({
            name: '',
            email: '',
            password: '',
            password_confirmation: '',
            role: roles[0] || '',
            sucursal_id: '',
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editandoId) {
            put(route('usuarios.update', editandoId), {
                onSuccess: () => cerrarModal(),
            });
        } else {
            post(route('usuarios.store'), {
                onSuccess: () => cerrarModal(),
            });
        }
    };

    const cargarParaEditar = (usuario) => {
        setEditandoId(usuario.id);
        setData({
            name: usuario.name,
            email: usuario.email,
            password: '',
            password_confirmation: '',
            role: usuario.roles?.[0]?.name || roles[0] || '',
            sucursal_id: usuario.sucursal_id ? String(usuario.sucursal_id) : '',
        });
        setModalOpen(true);
    };

    const eliminarUsuario = (usuario) => {
        if (confirm(`¿Estás seguro de eliminar al usuario "${usuario.name}"?`)) {
            destroy(route('usuarios.destroy', usuario.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-gray-800">
                        Gestión de Usuarios
                    </h2>
                    <button
                        type="button"
                        onClick={abrirNuevo}
                        className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors shrink-0"
                    >
                        <UserPlus className="w-4 h-4" />
                        <span className="hidden sm:inline">Nuevo Usuario</span>
                        <span className="sm:hidden">Nuevo</span>
                    </button>
                </div>
            }
        >
            <Head title="Usuarios" />

            {/* Tabla a ancho completo */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800">
                        Usuarios Registrados ({filtrados.length})
                    </h3>

                    <TableToolbar
                        busqueda={busqueda}
                        setBusqueda={setBusqueda}
                        porPagina={porPagina}
                        setPorPagina={setPorPagina}
                        placeholder="Buscar usuario, correo, rol o sucursal..."
                    />
                </div>

                {errors.error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                        {errors.error}
                    </div>
                )}

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Usuario
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Rol
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Sucursal
                                </th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {paginados.length > 0 ? (
                                paginados.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50/80 transition-colors">
                                        <td className="px-4 py-3.5">
                                            <div className="text-sm font-semibold text-gray-900">
                                                {user.name}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {user.email}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-sky-100 text-[#0277bd]">
                                                <Shield className="w-3 h-3" />
                                                {user.roleName}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                            <span
                                                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full ${
                                                    user.sucursal
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                                                }`}
                                            >
                                                <Store className="w-3 h-3" />
                                                {user.sucursalName}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    onClick={() => cargarParaEditar(user)}
                                                    title="Editar usuario"
                                                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>

                                                {auth.user.id !== user.id && (
                                                    <button
                                                        onClick={() => eliminarUsuario(user)}
                                                        title="Eliminar usuario"
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-4 py-8 text-center text-sm text-gray-400">
                                        No se encontraron usuarios con ese criterio.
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

            {/* MODAL: Formulario Crear / Editar Usuario */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white p-6 rounded-xl shadow-xl">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <UserPlus className="w-5 h-5 text-[#0277bd]" />
                                <h3 className="text-lg font-bold text-gray-800">
                                    {editandoId ? 'Editar Usuario' : 'Nuevo Usuario'}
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

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Nombre Completo
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ej: Carlos Mendoza"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm"
                                />
                                {errors.name && (
                                    <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Correo Electrónico
                                </label>
                                <input
                                    type="email"
                                    placeholder="usuario@empresa.com"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm"
                                />
                                {errors.email && (
                                    <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Rol Asignado
                                </label>
                                <select
                                    value={data.role}
                                    onChange={(e) => setData('role', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm"
                                >
                                    {roles.map((rol) => (
                                        <option key={rol} value={rol}>
                                            {rol}
                                        </option>
                                    ))}
                                </select>
                                {errors.role && (
                                    <p className="text-red-500 text-xs mt-1">{errors.role}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Sucursal Asignada
                                </label>
                                <select
                                    value={data.sucursal_id}
                                    onChange={(e) => setData('sucursal_id', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm"
                                >
                                    <option value="">Todas las sucursales (Dirección General)</option>
                                    {sucursales.map((suc) => (
                                        <option key={suc.id} value={suc.id}>
                                            {suc.nombre} {suc.codigo ? `(${suc.codigo})` : ''}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-[11px] text-gray-500 mt-1">
                                    Al iniciar sesión, el usuario cargará automáticamente el inventario y catálogos de su sucursal.
                                </p>
                                {errors.sucursal_id && (
                                    <p className="text-red-500 text-xs mt-1">{errors.sucursal_id}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Contraseña{' '}
                                    {editandoId && (
                                        <span className="text-xs font-normal text-gray-400">
                                            (Opcional al editar)
                                        </span>
                                    )}
                                </label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm"
                                />
                                {errors.password && (
                                    <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Confirmar Contraseña
                                </label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-xs focus:border-[#0277bd] focus:ring-[#0277bd] text-sm"
                                />
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={cerrarModal}
                                    className="bg-gray-100 text-gray-700 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 bg-[#0277bd] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors disabled:opacity-50"
                                >
                                    {editandoId ? 'Actualizar Usuario' : 'Guardar Usuario'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}