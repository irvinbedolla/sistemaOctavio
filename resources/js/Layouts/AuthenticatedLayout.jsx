import React, { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import {
    LayoutDashboard,
    Package,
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
    Users,
    CalendarRange,
    BadgeDollarSign,
    Calculator,
    TrendingUp,
    TrendingDown,
    FileSpreadsheet,
    Receipt,
    Ship,
    Wrench,
    ClipboardList,
    Compass,
    Sparkles,
    Settings,
    GraduationCap,
    HardHat,
} from 'lucide-react';

export default function AuthenticatedLayout({ header, children }) {
    const { auth, empresa_activa, empresas_disponibles = [] } = usePage().props;
    const user = auth.user;
    const sucursalesDisponibles = auth.sucursales || [];
    const sucursalActivaId = auth.sucursal_activa_id ?? '';

    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);

    const [administracionOpen, setAdministracionOpen] = useState(
        route().current('administracion.*') || route().current('catalogos.bancos.*')
    );
    const [catalogosOpen, setCatalogosOpen] = useState(route().current('catalogos.*'));
    const [comprasOpen, setComprasOpen] = useState(route().current('compras.*'));
    const [contabilidadOpen, setContabilidadOpen] = useState(route().current('contabilidad.*'));
    const [ventasRentasOpen, setVentasRentasOpen] = useState(
        route().current('rentas.*') || route().current('ventas.*')
    );

    const [forzarModalEmpresa, setForzarModalEmpresa] = useState(false);
    const [empresaSeleccionadaId, setEmpresaSeleccionadaId] = useState(
        empresa_activa?.id || (empresas_disponibles[0]?.id ?? '')
    );

    const [openLogistica, setOpenLogistica] = useState(route().current('logistica.*'));

    const [mantenimientoOpen, setMantenimientoOpen] = useState(
        route().current('mantenimiento.*')
    );

    const [transporteOpen, setTransporteOpen] = useState(
        route().current('transporte.*')
    );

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
    

    const ordenarAlfabeticamente = (items) =>
        [...items].sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));

    const submenusAdministracion = ordenarAlfabeticamente([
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
            name: 'Cuentas por Pagar',
            href: route('administracion.cuentas-por-pagar.index'),
            active: route().current('administracion.cuentas-por-pagar.*'),
            icon: ArrowUpCircle,
            pendiente: false,
        },
        {
            name: 'Ingresos vs Egresos',
            href: route('administracion.ingresos-egresos.index'),
            active: route().current('administracion.ingresos-egresos.*'),
            icon: BarChart3,
            pendiente: false,
        },
        {
            name: 'Por Cobrar',
            href: route('administracion.por-cobrar.index'),
            active: route().current('administracion.por-cobrar.*'),
            icon: ArrowDownCircle,
            pendiente: false,
        },
        {
            name: 'Préstamos',
            href: route('administracion.prestamos.index'),
            active: route().current('administracion.prestamos.*'),
            icon: HandCoins,
            pendiente: false,
        },
    ]);

    const submenusCatalogos = ordenarAlfabeticamente([
        {
            name: 'Almacenes',
            href: route('catalogos.almacenes.index'),
            active: route().current('catalogos.almacenes.*'),
            icon: Warehouse,
        },
        {
            name: 'Áreas',
            href: route('catalogos.areas.index'),
            active: route().current('catalogos.areas.*'),
            icon: Layers,
        },
        {
            name: 'Bancos',
            href: route('catalogos.bancos.index'),
            active: route().current('catalogos.bancos.*'),
            icon: Landmark,
        },
        {
            name: 'Clientes',
            href: route('catalogos.clientes.index'),
            active: route().current('catalogos.clientes.*'),
            icon: Users,
        },
        {
            name: 'Empleados',
            href: route('catalogos.empleados.index'),
            active: route().current('catalogos.empleados.*'),
            icon: IdCard,
        },
        {
            name: 'Empresas',
            href: route('catalogos.empresas.index'),
            active: route().current('catalogos.empresas.*'),
            icon: Building,
        },
        {
            name: 'Familias',
            href: route('catalogos.familias.index'),
            active: route().current('catalogos.familias.*'),
            icon: GitBranch,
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
            name: 'Roles y Permisos',
            href: route('catalogos.roles.index'),
            active: route().current('catalogos.roles.*'),
            icon: ShieldCheck,
        },
        {
            name: 'Subfamilias',
            href: route('catalogos.subfamilias.index'),
            active: route().current('catalogos.subfamilias.*'),
            icon: Tags,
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
            name: 'Unidades Métricas',
            href: route('catalogos.unidades-metricas.index'),
            active: route().current('catalogos.unidades-metricas.*'),
            icon: Scale,
        },
        {
            name: 'Usuarios',
            href: route('catalogos.usuarios.index'),
            active: route().current('catalogos.usuarios.*'),
            icon: UserCog,
        },
        {
            name: 'Venues / Salones',
            href: route('catalogos.venues.index'),
            active: route().current('catalogos.venues.*'),
            icon: MapPin,
        },
    ]);

    const submenusCompras = ordenarAlfabeticamente([
        {
            name: 'Compras Internacionales',
            href: route('compras.internacionales.index'),
            active: route().current('compras.internacionales.*'),
            icon: Globe,
            pendiente: false,
        },
        {
            name: 'Compras Nacionales',
            href: route('compras.nacionales.index'),
            active: route().current('compras.nacionales.*'),
            icon: ShoppingBag,
            pendiente: false,
        },
    ]);

    const submenusContabilidad = ordenarAlfabeticamente([
        {
            name: 'Concentrado IVA / ISR',
            href: route().has('contabilidad.concentrado.index')
                ? route('contabilidad.concentrado.index')
                : '#',
            active: route().current('contabilidad.concentrado.*'),
            icon: FileSpreadsheet,
            pendiente: !route().has('contabilidad.concentrado.index'),
        },
        {
            name: 'Egresos',
            href: route().has('contabilidad.egresos.index')
                ? route('contabilidad.egresos.index')
                : '#',
            active: route().current('contabilidad.egresos.*'),
            icon: TrendingDown,
            pendiente: !route().has('contabilidad.egresos.index'),
        },
        {
            name: 'Ingresos',
            href: route().has('contabilidad.ingresos.index')
                ? route('contabilidad.ingresos.index')
                : '#',
            active: route().current('contabilidad.ingresos.*'),
            icon: TrendingUp,
            pendiente: !route().has('contabilidad.ingresos.index'),
        },
        {
            name: 'IVA Pagado',
            href: route().has('contabilidad.iva-pagado.index')
                ? route('contabilidad.iva-pagado.index')
                : '#',
            active: route().current('contabilidad.iva-pagado.*'),
            icon: Receipt,
            pendiente: !route().has('contabilidad.iva-pagado.index'),
        },
    ]);

    const submenusVentasRentas = ordenarAlfabeticamente([
        {
            name: 'Rentas',
            href: route('rentas.index'),
            active: route().current('rentas.*'),
            icon: CalendarRange,
            pendiente: false,
        },
        {
            name: 'Ventas',
            href: route().has('ventas.index') ? route('ventas.index') : '#',
            active: route().current('ventas.*'),
            icon: BadgeDollarSign,
            pendiente: !route().has('ventas.index'),
        },
    ]);

    const submenusLogistica = ordenarAlfabeticamente([
        {
            name: 'Scouting',
            href: route().has('logistica.scouting.index') ? route('logistica.scouting.index') : '#',
            active: route().current('logistica.scouting.*'),
            icon: Compass,
            pendiente: !route().has('logistica.scouting.index'),
        },
        {
            name: 'Diagrama',
            href: route().has('logistica.diagrama.index') ? route('logistica.diagrama.index') : '#',
            active: route().current('logistica.diagrama.*'),
            icon: Compass,
            pendiente: !route().has('logistica.diagrama.index'),
        },
    ]);

    const submenusMantenimiento = ordenarAlfabeticamente([
        {
            name: 'Órdenes de Mantenimiento',
            href: route().has('mantenimiento.index') ? route('mantenimiento.index') : '#',
            active: route().current('mantenimiento.index'),
            icon: ClipboardList,
            pendiente: !route().has('mantenimiento.index'),
        },
        {
            name: 'Zonas de Trabajo',
            href: route().has('mantenimiento.zonas.index')
                ? route('mantenimiento.zonas.index')
                : '#',
            active: route().current('mantenimiento.zonas.*'),
            icon: MapPin,
            pendiente: !route().has('mantenimiento.zonas.index'),
        },
    ]);

    const submenusTransporte = [
        {
            name: 'Vehículos',
            href: route('transporte.index', { tab: 'vehiculos' }),
            active: route().current('transporte.*') && new URLSearchParams(window.location.search).get('tab') === 'vehiculos',
            icon: Truck,
            pendiente: false,
        },
        {
            name: 'Inventario Unidad',
            href: route('transporte.index', { tab: 'inventario' }),
            active: route().current('transporte.*') && new URLSearchParams(window.location.search).get('tab') === 'inventario',
            icon: Package,
            pendiente: false,
        },
        {
            name: 'Accesorios',
            href: route('transporte.index', { tab: 'accesorios' }),
            active: route().current('transporte.*') && new URLSearchParams(window.location.search).get('tab') === 'accesorios',
            icon: Wrench,
            pendiente: false,
        },
        {
            name: 'Bitácora',
            href: route('transporte.index', { tab: 'bitacora' }),
            active: route().current('transporte.*') && new URLSearchParams(window.location.search).get('tab') === 'bitacora',
            icon: ClipboardList,
            pendiente: false,
        },
        {
            name: 'Mantenimiento',
            href: route('transporte.index', { tab: 'mantenimiento' }),
            active: route().current('transporte.*') && new URLSearchParams(window.location.search).get('tab') === 'mantenimiento',
            icon: CalendarRange,
            pendiente: false,
        },
        {
            name: 'Bitácora Destino',
            href: route('transporte.index', { tab: 'bitacora_destino' }),
            active: route().current('transporte.*') && new URLSearchParams(window.location.search).get('tab') === 'bitacora_destino',
            icon: MapPin,
            pendiente: false,
        },
    ];


    // Módulos principales ordenados alfabéticamente (después de Calendario)
    const modulosPrincipales = ordenarAlfabeticamente([
        {
            key: 'administracion',
            name: 'Administración',
            icon: Wallet,
            isDropdown: true,
            open: administracionOpen,
            toggle: () => setAdministracionOpen(!administracionOpen),
            active: route().current('administracion.*') || route().current('catalogos.bancos.*'),
            submenus: submenusAdministracion,
        },
        {
            key: 'capacitaciones',
            name: 'Capacitaciones',
            icon: GraduationCap,
            isDropdown: false,
            href: route('capacitaciones.index'),
            active: route().current('capacitaciones.*'),
        },
        {
            key: 'catalogos',
            name: 'Catálogos',
            icon: FolderKanban,
            isDropdown: true,
            open: catalogosOpen,
            toggle: () => setCatalogosOpen(!catalogosOpen),
            active: route().current('catalogos.*'),
            submenus: submenusCatalogos,
        },
        {
            key: 'compras',
            name: 'Compras',
            icon: ShoppingBag,
            isDropdown: true,
            open: comprasOpen,
            toggle: () => setComprasOpen(!comprasOpen),
            active: route().current('compras.*'),
            submenus: submenusCompras,
        },
        {
            key: 'contabilidad',
            name: 'Contabilidad',
            icon: Calculator,
            isDropdown: true,
            open: contabilidadOpen,
            toggle: () => setContabilidadOpen(!contabilidadOpen),
            active: route().current('contabilidad.*'),
            submenus: submenusContabilidad,
        },
        {
            key: 'direccion',
            name: 'Dirección',
            icon: BarChart3,
            isDropdown: false,
            href: route('direccion.index'),
            active: route().current('direccion.*'),
        },
        {
            key: 'intendencia',
            name: 'Intendencia',
            icon: Sparkles,
            isDropdown: false,
            href: route('intendencia.index'),
            active: route().current('intendencia.*'),
        },
        {
            key: 'inventario',
            name: 'Inventario Equipos',
            icon: Package,
            isDropdown: false,
            href: route('inventario.index'),
            active: route().current('inventario.*'),
        },
        {
            key: 'importaciones',
            name: 'Importaciones',
            icon: Ship, // o Globe / Package si ya los tienes importados de lucide-react
            href: route('importaciones.index'),
            active: route().current('importaciones.*'),
        },
        {
            key: 'logistica',
            name: 'Logística',
            icon: Compass,
            isDropdown: true,
            open: openLogistica,
            toggle: () => setOpenLogistica(!openLogistica),
            active: route().current('logistica.*'),
            submenus: submenusLogistica,
                
        },
        {
            key: 'mantenimiento',
            name: 'Mantenimiento',
            icon: Wrench,
            isDropdown: true,
            open: mantenimientoOpen,
            toggle: () => setMantenimientoOpen(!mantenimientoOpen),
            active: route().current('mantenimiento.*'),
            submenus: submenusMantenimiento,
        },
        {
            key: 'rh',
            name: 'Recursos Humanos',
            icon: UserCheck,
            isDropdown: false,
            href: route('rh.index'),
            active: route().current('rh.*'),
        },
        {
            key: 'servicios',
            name: 'Servicios',
            icon: Settings,
            isDropdown: false,
            href: route('servicios.index'),
            active: route().current('servicios.*'),
        },
        {
            key: 'transporte',
            name: 'Transporte',
            icon: Truck,
            isDropdown: true,
            open: transporteOpen,
            toggle: () => setTransporteOpen(!transporteOpen),
            active: route().current('transporte.*'),
            submenus: submenusTransporte,
        },
        {
            key: 'tecnicos',
            name: 'Técnicos',
            icon: HardHat,
            isDropdown: false,
            href: route('tecnicos.index'),
            active: route().current('tecnicos.*'),
        },
        {
            key: 'ventas-rentas',
            name: 'Ventas y Rentas',
            icon: CalendarRange,
            isDropdown: true,
            open: ventasRentasOpen,
            toggle: () => setVentasRentasOpen(!ventasRentasOpen),
            active: route().current('rentas.*') || route().current('ventas.*'),
            submenus: submenusVentasRentas,
        },
    ]);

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
                <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
                    {/* Calendario (Inicio) */}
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

                    {sidebarOpen && (
                        <p className="px-3 pt-3 pb-1 text-[11px] font-bold tracking-wider text-sky-300/80 uppercase">
                            MÓDULOS
                        </p>
                    )}

                    {/* Módulos ordenados alfabéticamente */}
                    {modulosPrincipales.map((mod) => {
                        const ModIcon = mod.icon;

                        if (!mod.isDropdown) {
                            return (
                                <Link
                                    key={mod.key}
                                    href={mod.href}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                        mod.active
                                            ? 'bg-white/15 text-white shadow-sm'
                                            : 'text-sky-100 hover:bg-white/10 hover:text-white'
                                    } ${!sidebarOpen ? 'justify-center' : ''}`}
                                >
                                    <ModIcon className="w-5 h-5 shrink-0" />
                                    {sidebarOpen && <span>{mod.name}</span>}
                                </Link>
                            );
                        }

                        return (
                            <div key={mod.key}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!sidebarOpen) setSidebarOpen(true);
                                        mod.toggle();
                                    }}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                        mod.active
                                            ? 'bg-white/15 text-white'
                                            : 'text-sky-100 hover:bg-white/10 hover:text-white'
                                    } ${!sidebarOpen ? 'justify-center' : ''}`}
                                >
                                    <span className="flex items-center gap-3">
                                        <ModIcon className="w-5 h-5 shrink-0" />
                                        {sidebarOpen && <span>{mod.name}</span>}
                                    </span>
                                    {sidebarOpen &&
                                        (mod.open ? (
                                            <ChevronDown className="w-4 h-4 text-sky-200" />
                                        ) : (
                                            <ChevronRight className="w-4 h-4 text-sky-200" />
                                        ))}
                                </button>

                                {mod.open && sidebarOpen && (
                                    <div className="mt-1 ml-4 pl-3 border-l border-sky-400/30 space-y-1">
                                        {mod.submenus.map((sub) => {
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
                        );
                    })}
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