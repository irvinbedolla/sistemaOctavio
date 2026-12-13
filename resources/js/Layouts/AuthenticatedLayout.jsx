import React, { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import {
    LayoutDashboard,
    Package,
    Calendar,
    ShieldCheck,
    UserCog,
    Wallet,
    BarChart3,
    Menu,
    X,
    Building2,
    UserCircle,
    ChevronDown,
    ChevronRight,
    FolderKanban,
    Layers,
    GitBranch,
    Tags,
    Building,
    LogOut,
    User,
    CheckCircle2,
    MapPin,
    IdCard,
    Scale,
    Landmark,
    Briefcase,
    Navigation,
    Truck,
    Warehouse,
    UserCheck,
    Store,
    ArrowDownCircle,
    ArrowUpCircle,
    HandCoins,
    ShoppingBag,
    Globe,
} from 'lucide-react';

export default function AuthenticatedLayout({ header, children }) {
    const { auth, empresa_activa, empresas_disponibles = [] } = usePage().props;
    const user = auth.user;
    const sucursalesDisponibles = auth.sucursales || [];
    const sucursalActivaId = auth.sucursal_activa_id ?? '';

    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);

    // Mantener abierto el submenú de Catálogos si estamos dentro de alguna ruta de catálogos
    const [catalogosOpen, setCatalogosOpen] = useState(route().current('catalogos.*'));

    const [administracionOpen, setAdministracionOpen] = useState(
        route().current('administracion.*') || route().current('catalogos.bancos.*')
    );
    // Estado para cambiar empresa manualmente desde la barra superior
    const [forzarModalEmpresa, setForzarModalEmpresa] = useState(false);
    const [empresaSeleccionadaId, setEmpresaSeleccionadaId] = useState(
        empresa_activa?.id || (empresas_disponibles[0]?.id ?? '')
    );

    const [comprasOpen, setComprasOpen] = useState(route().current('compras.*'));

    // Sincronizar automáticamente cuando se crea o carga una empresa
    useEffect(() => {
        if (empresa_activa?.id) {
            setEmpresaSeleccionadaId(empresa_activa.id);
        } else if (!empresaSeleccionadaId && empresas_disponibles.length > 0) {
            setEmpresaSeleccionadaId(empresas_disponibles[0].id);
        }
    }, [empresa_activa, empresas_disponibles]);

    const mostrarModalEmpresa =
        (!empresa_activa &&
            empresas_disponibles.length > 0 &&
            !route().current('catalogos.empresas.*')) ||
        forzarModalEmpresa;

    const confirmarEmpresa = (e) => {
        e.preventDefault();
        const idFinal = empresaSeleccionadaId || empresas_disponibles[0]?.id;
        if (!idFinal) return;

        router.post(
            route('catalogos.empresas.seleccionar'),
            { empresa_id: idFinal },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setForzarModalEmpresa(false);
                },
            }
        );
    };

    const cambiarSucursal = (nuevaSucursalId) => {
        router.post(
            route('sucursal.cambiar'),
            { sucursal_id: nuevaSucursalId },
            { preserveScroll: true }
        );
    };

    const submenusCatalogos = [
        {
            name: 'Áreas',
            href: route('catalogos.areas.index'),
            active: route().current('catalogos.areas.*'),
            icon: Layers,
        },
        {
            name: 'Almacenes',
            href: route('catalogos.almacenes.index'),
            active: route().current('catalogos.almacenes.*'),
            icon: Warehouse,
        },
        {
            name: 'Familias',
            href: route('catalogos.familias.index'),
            active: route().current('catalogos.familias.*'),
            icon: GitBranch,
        },
        {
            name: 'Subfamilias',
            href: route('catalogos.subfamilias.index'),
            active: route().current('catalogos.subfamilias.*'),
            icon: Tags,
        },
        {
            name: 'Venues / Salones',
            href: route('catalogos.venues.index'),
            active: route().current('catalogos.venues.*'),
            icon: MapPin,
        },
        {
            name: 'Empresas',
            href: route('catalogos.empresas.index'),
            active: route().current('catalogos.empresas.*'),
            icon: Building,
        },
        {
            name: 'Empleados',
            href: route('catalogos.empleados.index'),
            active: route().current('catalogos.empleados.*'),
            icon: IdCard,
        },
        {
            name: 'Proveedores',
            href: route('catalogos.proveedores.index'),
            active: route().current('catalogos.proveedores.*'),
            icon: Truck,
        },
        {
            name: 'Puestos',
            href: route('catalogos.puestos.index'),
            active: route().current('catalogos.puestos.*'),
            icon: Briefcase,
        },
        {
            name: 'Unidades Métricas',
            href: route('catalogos.unidades-metricas.index'),
            active: route().current('catalogos.unidades-metricas.*'),
            icon: Scale,
        },
        {
            name: 'Bancos',
            href: route('catalogos.bancos.index'),
            active: route().current('catalogos.bancos.*'),
            icon: Landmark,
        },
        {
            name: 'Sucursales',
            href: route('catalogos.sucursales.index'),
            active: route().current('catalogos.sucursales.*'),
            icon: Store,
        },
        {
            name: 'Ubicaciones',
            href: route('catalogos.ubicaciones.index'),
            active: route().current('catalogos.ubicaciones.*'),
            icon: Navigation,
        },
        {
            name: 'Usuarios',
            href: route('catalogos.usuarios.index'),
            active: route().current('catalogos.usuarios.*'),
            icon: UserCog,
        },
        {
            name: 'Roles y Permisos',
            href: route('catalogos.roles.index'),
            active: route().current('catalogos.roles.*'),
            icon: ShieldCheck,
        },
    ];

    const submenusAdministracion = [
        {
            name: 'Bancos',
            href: route('catalogos.bancos.index'),
            active: route().current('catalogos.bancos.*'),
            icon: Landmark,
            pendiente: false,
        },
        {
            name: 'Caja Chica',
            href: route('administracion.caja-chica.index'),
            active: route().current('administracion.caja-chica.*'),
            icon: Wallet,
            pendiente: false,
        },
        {
            name: 'Por Cobrar',
            href: '#',
            active: false,
            icon: ArrowDownCircle,
            pendiente: true,
        },
        {
            name: 'Por Pagar',
            href: '#',
            active: false,
            icon: ArrowUpCircle,
            pendiente: true,
        },
        {
            name: 'Préstamos',
            href: route('administracion.prestamos.index'),
            active: route().current('administracion.prestamos.*'),
            icon: HandCoins,
            pendiente: false,
        },
        {
            name: 'Ingresos vs Egresos',
            href: '#',
            active: false,
            icon: BarChart3,
            pendiente: true,
        },
    ];

    const submenusCompras = [
        {
            name: 'Compras Nacionales',
            href: route('compras.nacionales.index'),
            active: route().current('compras.nacionales.*'),
            icon: ShoppingBag,
            pendiente: false,
        },
        {
            name: 'Compras Internacionales',
            href: route('compras.internacionales.index'),
            active: route().current('compras.internacionales.*'),
            icon: Globe,
            pendiente: false,
        },
    ];

    return (
        <div className="min-h-screen bg-[#f4f6f9] flex">
            {/* MODAL OBLIGATORIO DE SELECCIÓN DE EMPRESA */}
            {mostrarModalEmpresa && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100 animate-fade-in">
                        <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
                            <div className="p-2.5 bg-sky-100 text-[#0277bd] rounded-xl">
                                <Building2 className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Seleccionar Empresa Activa
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Los datos fiscales (RFC, Razón Social, Dirección) se usarán por defecto en tus cotizaciones y facturas.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={confirmarEmpresa} className="space-y-4">
                            <div className="space-y-2 max-h-60 overflow-y-auto">
                                {empresas_disponibles.map((emp) => (
                                    <label
                                        key={emp.id}
                                        className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                                            Number(empresaSeleccionadaId) === emp.id
                                                ? 'border-[#0277bd] bg-sky-50/70'
                                                : 'border-gray-200 hover:bg-gray-50'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="empresa_id"
                                            value={emp.id}
                                            checked={Number(empresaSeleccionadaId) === emp.id}
                                            onChange={() => setEmpresaSeleccionadaId(emp.id)}
                                            className="mt-1 text-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-bold text-gray-900 truncate">
                                                {emp.nombre_comercial}
                                            </p>
                                            <p className="text-xs text-gray-600 truncate">
                                                {emp.razon_social}
                                            </p>
                                            <p className="text-[11px] font-mono text-gray-500 mt-0.5">
                                                RFC: {emp.rfc} • CP: {emp.codigo_postal}
                                            </p>
                                        </div>
                                    </label>
                                ))}
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-gray-100 gap-2">
                                <Link
                                    href={route('catalogos.empresas.index')}
                                    onClick={() => setForzarModalEmpresa(false)}
                                    className="text-xs text-[#0277bd] font-semibold hover:underline"
                                >
                                    + Administrar empresas
                                </Link>

                                <div className="flex gap-2">
                                    {empresa_activa && (
                                        <button
                                            type="button"
                                            onClick={() => setForzarModalEmpresa(false)}
                                            className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                                        >
                                            Cancelar
                                        </button>
                                    )}
                                    <button
                                        type="submit"
                                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0277bd] rounded-lg hover:bg-[#01579b] shadow-xs"
                                    >
                                        <CheckCircle2 className="w-4 h-4" />
                                        Trabajar con esta empresa
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* OVERLAY MÓVIL */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/50 lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* SIDEBAR LATERAL */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-[#0277bd] text-white transition-all duration-300 ease-in-out lg:static
                ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                ${sidebarOpen ? 'w-64' : 'w-20'}`}
            >
                {/* LOGO */}
                <div className="flex items-center justify-center h-16 px-4 bg-[#01579b] border-b border-sky-800/50">
                    <Link href={route('dashboard')} className="flex items-center gap-2 overflow-hidden">
                        <div className="bg-white text-[#0277bd] font-extrabold px-3 py-1.5 rounded-md shadow-sm text-sm tracking-wider whitespace-nowrap">
                            {sidebarOpen ? 'AV RENTALS' : 'AV'}
                        </div>
                    </Link>

                    <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="ml-auto text-sky-200 hover:text-white lg:hidden"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* MENÚ DE NAVEGACIÓN */}
                <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
                    {/* Inicio */}
                    <div>
                        <Link
                            href={route('dashboard')}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                route().current('dashboard')
                                    ? 'bg-white/15 text-white shadow-sm'
                                    : 'text-sky-100 hover:bg-white/10 hover:text-white'
                            } ${!sidebarOpen ? 'justify-center' : ''}`}
                        >
                            <LayoutDashboard className="w-5 h-5 shrink-0" />
                            {sidebarOpen && <span>Calendario</span>}
                        </Link>
                    </div>

                    {/* ADMINISTRACIÓN (DESPLEGABLE) */}
                    <div>
                        {sidebarOpen && (
                            <p className="px-3 mb-2 text-[11px] font-bold tracking-wider text-sky-300/80 uppercase">
                                FINANZAS
                            </p>
                        )}
                        <button
                            type="button"
                            onClick={() => {
                                if (!sidebarOpen) setSidebarOpen(true);
                                setAdministracionOpen(!administracionOpen);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                route().current('administracion.*') || route().current('catalogos.bancos.*')
                                    ? 'bg-white/15 text-white'
                                    : 'text-sky-100 hover:bg-white/10 hover:text-white'
                            } ${!sidebarOpen ? 'justify-center' : ''}`}
                        >
                            <span className="flex items-center gap-3">
                                <Wallet className="w-5 h-5 shrink-0" />
                                {sidebarOpen && <span>Administración</span>}
                            </span>
                            {sidebarOpen &&
                                (administracionOpen ? (
                                    <ChevronDown className="w-4 h-4 text-sky-200" />
                                ) : (
                                    <ChevronRight className="w-4 h-4 text-sky-200" />
                                ))}
                        </button>

                        {administracionOpen && sidebarOpen && (
                            <div className="mt-1 ml-4 pl-3 border-l border-sky-400/30 space-y-1">
                                {submenusAdministracion.map((sub) => {
                                    const SubIcon = sub.icon;
                                    return (
                                        <Link
                                            key={sub.name}
                                            href={sub.href}
                                            onClick={(e) => {
                                                if (sub.pendiente) e.preventDefault();
                                            }}
                                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                                                sub.active
                                                    ? 'bg-white text-[#0277bd] font-bold shadow-xs'
                                                    : sub.pendiente
                                                    ? 'text-sky-200/60 cursor-not-allowed'
                                                    : 'text-sky-200 hover:bg-white/10 hover:text-white'
                                            }`}
                                        >
                                            <span className="flex items-center gap-2.5">
                                                <SubIcon className="w-4 h-4 shrink-0" />
                                                <span>{sub.name}</span>
                                            </span>
                                            {sub.pendiente && (
                                                <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-sky-900/50 text-sky-200">
                                                    Pronto
                                                </span>
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* CATÁLOGOS (DESPLEGABLE) */}
                     <div>
                        {sidebarOpen && (
                            <p className="px-3 mb-2 text-[11px] font-bold tracking-wider text-sky-300/80 uppercase">
                                CONFIGURACIÓN
                            </p>
                        )}
                        <button
                            type="button"
                            onClick={() => {
                                if (!sidebarOpen) setSidebarOpen(true);
                                setCatalogosOpen(!catalogosOpen);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                route().current('catalogos.*')
                                    ? 'bg-white/15 text-white'
                                    : 'text-sky-100 hover:bg-white/10 hover:text-white'
                            } ${!sidebarOpen ? 'justify-center' : ''}`}
                        >
                            <span className="flex items-center gap-3">
                                <FolderKanban className="w-5 h-5 shrink-0" />
                                {sidebarOpen && <span>Catálogos</span>}
                            </span>
                            {sidebarOpen &&
                                (catalogosOpen ? (
                                    <ChevronDown className="w-4 h-4 text-sky-200" />
                                ) : (
                                    <ChevronRight className="w-4 h-4 text-sky-200" />
                                ))}
                        </button>

                        {/* Submenús de Catálogos */}
                        {catalogosOpen && sidebarOpen && (
                            <div className="mt-1 ml-4 pl-3 border-l border-sky-400/30 space-y-1">
                                {submenusCatalogos.map((sub) => {
                                    const SubIcon = sub.icon;
                                    return (
                                        <Link
                                            key={sub.name}
                                            href={sub.href}
                                            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                                                sub.active
                                                    ? 'bg-white text-[#0277bd] font-bold shadow-xs'
                                                    : 'text-sky-200 hover:bg-white/10 hover:text-white'
                                            }`}
                                        >
                                            <SubIcon className="w-4 h-4 shrink-0" />
                                            <span>{sub.name}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* COMPRAS (DESPLEGABLE) */}
                    <div>
                        {sidebarOpen && (
                            <p className="px-3 mb-2 text-[11px] font-bold tracking-wider text-sky-300/80 uppercase">
                                ADQUISICIONES
                            </p>
                        )}
                        <button
                            type="button"
                            onClick={() => {
                                if (!sidebarOpen) setSidebarOpen(true);
                                setComprasOpen(!comprasOpen);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                route().current('compras.*')
                                    ? 'bg-white/15 text-white'
                                    : 'text-sky-100 hover:bg-white/10 hover:text-white'
                            } ${!sidebarOpen ? 'justify-center' : ''}`}
                        >
                            <span className="flex items-center gap-3">
                                <ShoppingBag className="w-5 h-5 shrink-0" />
                                {sidebarOpen && <span>Compras</span>}
                            </span>
                            {sidebarOpen &&
                                (comprasOpen ? (
                                    <ChevronDown className="w-4 h-4 text-sky-200" />
                                ) : (
                                    <ChevronRight className="w-4 h-4 text-sky-200" />
                                ))}
                        </button>

                        {comprasOpen && sidebarOpen && (
                            <div className="mt-1 ml-4 pl-3 border-l border-sky-400/30 space-y-1">
                                {submenusCompras.map((sub) => {
                                    const SubIcon = sub.icon;
                                    return (
                                        <Link
                                            key={sub.name}
                                            href={sub.href}
                                            onClick={(e) => {
                                                if (sub.pendiente) e.preventDefault();
                                            }}
                                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                                                sub.active
                                                    ? 'bg-white text-[#0277bd] font-bold shadow-xs'
                                                    : sub.pendiente
                                                    ? 'text-sky-200/60 cursor-not-allowed'
                                                    : 'text-sky-200 hover:bg-white/10 hover:text-white'
                                            }`}
                                        >
                                            <span className="flex items-center gap-2.5">
                                                <SubIcon className="w-4 h-4 shrink-0" />
                                                <span>{sub.name}</span>
                                            </span>
                                            {sub.pendiente && (
                                                <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-sky-900/50 text-sky-200">
                                                    Pronto
                                                </span>
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* OPERACIÓN */}
                    <div>
                        {sidebarOpen && (
                            <p className="px-3 mb-2 text-[11px] font-bold tracking-wider text-sky-300/80 uppercase">
                                OPERACIÓN
                            </p>
                        )}
                        <div className="space-y-1">
                            <Link
                                href={route('inventario.index')}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                    route().current('inventario.*')
                                        ? 'bg-white/15 text-white shadow-sm'
                                        : 'text-sky-100 hover:bg-white/10 hover:text-white'
                                } ${!sidebarOpen ? 'justify-center' : ''}`}
                            >
                                <Package className="w-5 h-5 shrink-0" />
                                {sidebarOpen && <span>Inventario Equipos</span>}
                            </Link>
                            <Link
                                href={route('rh.index')}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                    route().current('rh.*')
                                        ? 'bg-white/15 text-white shadow-sm'
                                        : 'text-sky-100 hover:bg-white/10 hover:text-white'
                                } ${!sidebarOpen ? 'justify-center' : ''}`}
                            >
                                <UserCheck className="w-5 h-5 shrink-0" />
                                {sidebarOpen && <span>Recursos Humanos</span>}
                            </Link>
                            <Link
                                href="#"
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sky-100 hover:bg-white/10 hover:text-white ${
                                    !sidebarOpen ? 'justify-center' : ''
                                }`}
                            >
                                <Calendar className="w-5 h-5 shrink-0" />
                                {sidebarOpen && <span>Reservas y Rentas</span>}
                            </Link>
                        </div>
                    </div>

                </nav>
            </aside>

            {/* CONTENEDOR PRINCIPAL */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* NAVBAR SUPERIOR BLANCA */}
                <header className="sticky top-0 z-20 flex items-center justify-between h-16 px-4 sm:px-6 bg-white border-b border-gray-200 shadow-xs">
                    <div className="flex items-center gap-3 flex-wrap">
                        <button
                            onClick={() => setMobileMenuOpen(true)}
                            className="p-2 text-gray-600 rounded-lg hover:bg-gray-100 lg:hidden"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="hidden lg:flex p-2 text-[#1e40af] rounded-lg hover:bg-gray-100 transition-colors"
                            title="Mostrar / Ocultar menú"
                        >
                            <Menu className="w-5 h-5" />
                        </button>

                        {/* Botón Empresa Activa */}
                        <button
                            type="button"
                            onClick={() => {
                                if (empresas_disponibles.length > 0) {
                                    setForzarModalEmpresa(true);
                                } else {
                                    router.visit(route('catalogos.empresas.index'));
                                }
                            }}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-gray-600 hover:bg-sky-50 transition-colors border border-transparent hover:border-sky-200"
                            title="Haz clic para cambiar de empresa"
                        >
                            <Building2 className="w-5 h-5 text-[#0277bd]" />
                            <span>
                                Empresa:{' '}
                                <strong className="text-gray-900 font-bold">
                                    {empresa_activa
                                        ? `${empresa_activa.nombre_comercial} (${empresa_activa.rfc})`
                                        : 'Sin seleccionar (Clic para configurar)'}
                                </strong>
                            </span>
                        </button>

                        {/* Selector / Indicador de Sucursal Activa */}
                        {sucursalesDisponibles.length > 0 ? (
                            <div className="flex items-center gap-1.5 bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-lg text-xs">
                                <Store className="w-4 h-4 text-[#0277bd]" />
                                <span className="font-bold text-[#01579b]">Sucursal:</span>
                                {user.sucursal_id ? (
                                    <span className="font-bold text-gray-800">
                                        {sucursalesDisponibles.find(
                                            (s) => Number(s.id) === Number(user.sucursal_id)
                                        )?.nombre || 'Asignada'}
                                    </span>
                                ) : (
                                    <select
                                        value={sucursalActivaId || ''}
                                        onChange={(e) => cambiarSucursal(e.target.value)}
                                        className="border-0 bg-transparent py-0 pl-1 pr-6 text-xs font-bold text-[#0277bd] focus:ring-0 cursor-pointer"
                                    >
                                        <option value="">Todas las sucursales</option>
                                        {sucursalesDisponibles.map((suc) => (
                                            <option key={suc.id} value={suc.id}>
                                                {suc.nombre} {suc.codigo ? `(${suc.codigo})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        ) : (
                            <Link
                                href={route('catalogos.sucursales.index')}
                                className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 hover:bg-amber-100 px-3 py-1.5 rounded-lg text-xs font-bold text-amber-800 transition-colors"
                            >
                                <Store className="w-4 h-4" />
                                + Agregar Sucursales
                            </Link>
                        )}
                        
                    </div>

                    {/* Perfil de Usuario */}
                    <div className="relative">
                        <button
                            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 rounded-full hover:bg-gray-100 transition-colors"
                        >
                            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#1d4ed8] text-white">
                                <UserCircle className="w-5 h-5" />
                            </span>
                            <span className="hidden sm:inline font-semibold text-gray-800">
                                {user.name}
                            </span>
                            <ChevronDown className="w-4 h-4 text-gray-500" />
                        </button>

                        {userDropdownOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setUserDropdownOpen(false)}
                                />
                                <div className="absolute right-0 z-20 w-48 mt-2 bg-white border border-gray-100 rounded-xl shadow-lg py-1.5">
                                    <div className="px-4 py-2 border-b border-gray-100">
                                        <p className="text-xs text-gray-400">Sesión activa</p>
                                        <p className="text-sm font-semibold text-gray-800 truncate">
                                            {user.email}
                                        </p>
                                    </div>

                                    <Link
                                        href={route('profile.edit')}
                                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                    >
                                        <User className="w-4 h-4 text-gray-400" />
                                        Mi Perfil
                                    </Link>

                                    <Link
                                        href={route('logout')}
                                        method="post"
                                        as="button"
                                        className="flex items-center w-full gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Cerrar Sesión
                                    </Link>
                                </div>
                            </>
                        )}
                    </div>
                </header>

                {/* CONTENIDO */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    {header && <div className="mb-6">{header}</div>}
                    {children}
                </main>
            </div>
        </div>
    );
}