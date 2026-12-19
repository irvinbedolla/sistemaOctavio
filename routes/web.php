<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\AreaController;
use App\Http\Controllers\FamiliaController;
use App\Http\Controllers\SubfamiliaController;
use App\Http\Controllers\EmpresaController;
use App\Http\Controllers\CalendarioController;
use App\Http\Controllers\VenueController;
use App\Http\Controllers\EmpleadoController;
use App\Http\Controllers\UnidadMetricaController;
use App\Http\Controllers\BancoController;
use App\Http\Controllers\PuestoController;
use App\Http\Controllers\UbicacionController;
use App\Http\Controllers\ProveedorController;
use App\Http\Controllers\AlmacenController;
use App\Http\Controllers\InventarioController;
use App\Http\Controllers\RecursosHumanosController;
use App\Http\Controllers\SucursalController;
use App\Http\Controllers\CajaChicaController;
use App\Http\Controllers\PrestamoController;
use App\Http\Controllers\CompraNacionalController;
use App\Http\Controllers\CompraInternacionalController;
use App\Http\Controllers\CuentaPorPagarController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\RentaController;
use App\Http\Controllers\VentaController;
use App\Http\Controllers\AdministracionFinanzasController;
use App\Http\Controllers\ContabilidadController;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\ImportacionController;
use App\Http\Controllers\ScoutingController;
use App\Http\Controllers\LogisticaDiagramaController;
use App\Http\Controllers\MantenimientoController;
use App\Http\Controllers\ZonaTrabajoController;
use App\Http\Controllers\IntendenciaController;
use App\Http\Controllers\ServicioController;
use App\Http\Controllers\CapacitacionController;
use App\Http\Controllers\TecnicoController;
use App\Http\Controllers\TransporteController;
use App\Http\Controllers\TransporteAccesorio;
use App\Http\Controllers\DireccionController;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    

    Route::prefix('catalogos')->name('catalogos.')->group(function () {
        Route::resource('areas', AreaController::class)->except(['create', 'show', 'edit']);
        Route::resource('familias', FamiliaController::class)->except(['create', 'show', 'edit']);
        Route::resource('subfamilias', SubfamiliaController::class)->except(['create', 'show', 'edit']);
        Route::resource('empresas', EmpresaController::class)->except(['create', 'show', 'edit']);
        Route::post('empresas/seleccionar', [EmpresaController::class, 'seleccionar'])->name('empresas.seleccionar');
        Route::resource('venues', VenueController::class)->except(['create', 'show', 'edit']);
        Route::resource('empleados', EmpleadoController::class)->except(['create', 'show', 'edit']);
        Route::resource('unidades-metricas', UnidadMetricaController::class)->except(['create', 'show', 'edit']);
        Route::resource('bancos', BancoController::class)->except(['create', 'show', 'edit']);
        Route::resource('puestos', PuestoController::class)->except(['create', 'show', 'edit']);
        Route::resource('ubicaciones', UbicacionController::class)->except(['create', 'show', 'edit']);

        // Rutas principales con prefijo catalogos.* (usadas por AuthenticatedLayout.jsx)
        Route::get('/roles', [RoleController::class, 'index'])->name('roles.index');
        Route::post('/roles', [RoleController::class, 'store'])->name('roles.store');
        Route::put('/roles/{role}', [RoleController::class, 'update'])->name('roles.update');
        Route::delete('/roles/{role}', [RoleController::class, 'destroy'])->name('roles.destroy');

        Route::get('/usuarios', [UserController::class, 'index'])->name('usuarios.index');
        Route::post('/usuarios', [UserController::class, 'store'])->name('usuarios.store');
        Route::put('/usuarios/{user}', [UserController::class, 'update'])->name('usuarios.update');
        Route::delete('/usuarios/{user}', [UserController::class, 'destroy'])->name('usuarios.destroy');

        Route::resource('proveedores', ProveedorController::class)->parameters(['proveedores' => 'proveedor'])
            ->except(['create', 'show', 'edit']);
        Route::resource('almacenes', AlmacenController::class)->parameters(['almacenes' => 'almacen'])
            ->except(['create', 'show', 'edit']);
        Route::resource('sucursales', SucursalController::class)
            ->parameters(['sucursales' => 'sucursal'])
            ->except(['create', 'show', 'edit']);
        Route::resource('clientes', ClienteController::class)
            ->parameters(['clientes' => 'cliente'])
            ->except(['create', 'show', 'edit']);
        Route::delete('/clientes/{cliente}/documento/{campo}', [ClienteController::class, 'eliminarDocumento'])
            ->name('clientes.documento.destroy');
    });

    // Alias fuera de catalogos (usados por Roles.jsx y Usuarios.jsx)
    Route::post('/roles', [RoleController::class, 'store'])->name('roles.store');
    Route::put('/roles/{role}', [RoleController::class, 'update'])->name('roles.update');
    Route::delete('/roles/{role}', [RoleController::class, 'destroy'])->name('roles.destroy');

    Route::post('/usuarios', [UserController::class, 'store'])->name('usuarios.store');
    Route::put('/usuarios/{user}', [UserController::class, 'update'])->name('usuarios.update');
    Route::delete('/usuarios/{user}', [UserController::class, 'destroy'])->name('usuarios.destroy');


    Route::prefix('recursos-humanos')->name('rh.')->group(function () {
        Route::get('/', [RecursosHumanosController::class, 'index'])->name('index');
        Route::post('/perfiles', [RecursosHumanosController::class, 'storePerfil'])->name('perfiles.store');
        Route::put('/perfiles/{perfil}', [RecursosHumanosController::class, 'updatePerfil'])->name('perfiles.update');
        Route::delete('/perfiles/{perfil}', [RecursosHumanosController::class, 'destroyPerfil'])->name('perfiles.destroy');
        Route::get('/perfiles/{perfil}/pdf', [RecursosHumanosController::class, 'generarPdf'])->name('perfiles.pdf');
        Route::post('/perfiles/{perfil}/enviar-correo', [RecursosHumanosController::class, 'enviarCorreo'])->name('perfiles.correo');
        // Evaluaciones de Empleados
        Route::post('/evaluaciones', [RecursosHumanosController::class, 'storeEvaluacion'])->name('evaluaciones.store');
        Route::put('/evaluaciones/{evaluacion}', [RecursosHumanosController::class, 'updateEvaluacion'])->name('evaluaciones.update');
        Route::delete('/evaluaciones/{evaluacion}', [RecursosHumanosController::class, 'destroyEvaluacion'])->name('evaluaciones.destroy');
        Route::get('/evaluaciones/{evaluacion}/pdf', [RecursosHumanosController::class, 'generarPdfEvaluacion'])->name('evaluaciones.pdf');
        Route::post('/evaluaciones/{evaluacion}/subir-archivo', [RecursosHumanosController::class, 'subirArchivoEvaluacion'])->name('evaluaciones.subir');
        // Incentivos de Empleados
        Route::post('/incentivos', [RecursosHumanosController::class, 'storeIncentivo'])->name('incentivos.store');
        Route::put('/incentivos/{incentivo}', [RecursosHumanosController::class, 'updateIncentivo'])->name('incentivos.update');
        Route::patch('/incentivos/{incentivo}/estatus', [RecursosHumanosController::class, 'cambiarEstatusIncentivo'])->name('incentivos.estatus');
        Route::delete('/incentivos/{incentivo}', [RecursosHumanosController::class, 'destroyIncentivo'])->name('incentivos.destroy');
        // Agencias
        Route::post('/agencias', [RecursosHumanosController::class, 'storeAgencia'])->name('agencias.store');
        Route::put('/agencias/{agencia}', [RecursosHumanosController::class, 'updateAgencia'])->name('agencias.update');
        Route::delete('/agencias/{agencia}', [RecursosHumanosController::class, 'destroyAgencia'])->name('agencias.destroy');
    });

    //Rutas de Inventario
    Route::resource('inventario', InventarioController::class)->parameters(['inventario' => 'articulo'])
    ->except(['create', 'show', 'edit']);
    Route::post('/inventario/catalogo-rapido', [InventarioController::class, 'storeCatalogoRapido'])
    ->name('inventario.catalogo-rapido');
    Route::get('/inventario/{articulo}/historial-compras', [InventarioController::class, 'historialCompras'])
    ->name('inventario.historial-compras');

    //Rutas del calendario
    Route::get('/dashboard', [CalendarioController::class, 'index'])->name('dashboard');
    Route::post('/calendario', [CalendarioController::class, 'store'])->name('calendario.store');
    Route::put('/calendario/{evento}', [CalendarioController::class, 'update'])->name('calendario.update');
    Route::delete('/calendario/{evento}', [CalendarioController::class, 'destroy'])->name('calendario.destroy');

    Route::post('/cambiar-sucursal', function (\Illuminate\Http\Request $request) {
        $user = $request->user();
        if (!$user->sucursal_id) {
            session(['sucursal_activa_id' => $request->input('sucursal_id') ?: null]);
        }
        return back();
    })->name('sucursal.cambiar');

    Route::prefix('administracion')->name('administracion.')->group(function () {
        Route::get('/caja-chica', [CajaChicaController::class, 'index'])->name('caja-chica.index');
        Route::post('/caja-chica', [CajaChicaController::class, 'store'])->name('caja-chica.store');
        Route::post('/caja-chica/{movimiento}/actualizar', [CajaChicaController::class, 'update'])->name('caja-chica.update');
        Route::delete('/caja-chica/{movimiento}', [CajaChicaController::class, 'destroy'])->name('caja-chica.destroy');
    
        Route::post('/caja-chica/fondo-inicial', [CajaChicaController::class, 'guardarFondoInicial'])->name('caja-chica.fondo-inicial');
        Route::post('/caja-chica/incrementos', [CajaChicaController::class, 'solicitarIncremento'])->name('caja-chica.incrementos.store');
        Route::patch('/caja-chica/incrementos/{incremento}/estatus', [CajaChicaController::class, 'cambiarEstatusIncremento'])->name('caja-chica.incrementos.estatus');
    
        Route::get('/caja-chica/pdf', [CajaChicaController::class, 'generarPdf'])->name('caja-chica.pdf');
        Route::post('/caja-chica/enviar-correo', [CajaChicaController::class, 'enviarCorreo'])->name('caja-chica.enviar-correo');

        Route::get('/prestamos', [PrestamoController::class, 'index'])->name('prestamos.index');
        Route::post('/prestamos', [PrestamoController::class, 'store'])->name('prestamos.store');
        Route::put('/prestamos/{prestamo}', [PrestamoController::class, 'update'])->name('prestamos.update');
        Route::delete('/prestamos/{prestamo}', [PrestamoController::class, 'destroy'])->name('prestamos.destroy');
        Route::post('/prestamos/{prestamo}/abonos', [PrestamoController::class, 'registrarAbono'])->name('prestamos.abonos.store');
        Route::delete('/prestamos/abonos/{abono}', [PrestamoController::class, 'eliminarAbono'])->name('prestamos.abonos.destroy');
        
        Route::get('/cuentas-por-pagar', [CuentaPorPagarController::class, 'index'])->name('cuentas-por-pagar.index');
        Route::patch('/cuentas-por-pagar/{compra}/estatus', [CuentaPorPagarController::class, 'cambiarEstatus'])->name('cuentas-por-pagar.estatus');
        Route::patch('/cuentas-por-pagar/{compra}/datos', [CuentaPorPagarController::class, 'actualizarDatos'])->name('cuentas-por-pagar.datos');
    
        Route::get('/por-cobrar', [AdministracionFinanzasController::class, 'porCobrar'])->name('por-cobrar.index');
        Route::post('/por-cobrar/actualizar-estatus', [AdministracionFinanzasController::class, 'actualizarEstatusCobro'])->name('por-cobrar.actualizar-estatus');
        Route::get('/ingresos-egresos', [AdministracionFinanzasController::class, 'ingresosEgresos'])->name('ingresos-egresos.index');
    });

    Route::middleware(['auth', 'verified'])->prefix('compras')->name('compras.')->group(function () {
        // Compras Nacionales
        Route::get('/nacionales', [CompraNacionalController::class, 'index'])->name('nacionales.index');
        Route::post('/nacionales', [CompraNacionalController::class, 'store'])->name('nacionales.store');
        Route::put('/nacionales/{compra}', [CompraNacionalController::class, 'update'])->name('nacionales.update');
        Route::patch('/nacionales/{compra}/estatus', [CompraNacionalController::class, 'cambiarEstatus'])->name('nacionales.estatus');
        Route::delete('/nacionales/{compra}', [CompraNacionalController::class, 'destroy'])->name('nacionales.destroy');
        Route::get('/nacionales/{compra}/pdf', [CompraNacionalController::class, 'generarPdf'])->name('nacionales.pdf');
        Route::post('/nacionales/{compra}/enviar-correo', [CompraNacionalController::class, 'enviarCorreo'])->name('nacionales.enviar-correo');
    
        // Compras Internacionales
        Route::get('/internacionales', [CompraInternacionalController::class, 'index'])->name('internacionales.index');
        Route::post('/internacionales', [CompraInternacionalController::class, 'store'])->name('internacionales.store');
        Route::put('/internacionales/{compra}', [CompraInternacionalController::class, 'update'])->name('internacionales.update');
        Route::patch('/internacionales/{compra}/estatus', [CompraInternacionalController::class, 'cambiarEstatus'])->name('internacionales.estatus');
        Route::delete('/internacionales/{compra}', [CompraInternacionalController::class, 'destroy'])->name('internacionales.destroy');
        Route::get('/internacionales/{compra}/pdf', [CompraInternacionalController::class, 'generarPdf'])->name('internacionales.pdf');
        Route::post('/internacionales/{compra}/enviar-correo', [CompraInternacionalController::class, 'enviarCorreo'])->name('internacionales.enviar-correo');
    });

    Route::prefix('rentas')->name('rentas.')->group(function () {
        Route::get('/', [RentaController::class, 'index'])->name('index');
        Route::post('/', [RentaController::class, 'store'])->name('store');
        Route::put('/{renta}', [RentaController::class, 'update'])->name('update');
        Route::delete('/{renta}', [RentaController::class, 'destroy'])->name('destroy');

        Route::post('/{renta}/generar-contrato', [RentaController::class, 'generarContrato'])->name('generar-contrato');
        Route::post('/{renta}/devolver-equipo', [RentaController::class, 'devolverEquipo'])->name('devolver-equipo');
        Route::post('/{renta}/copiar', [RentaController::class, 'copiar'])->name('copiar');
        Route::get('/{renta}/pdf', [RentaController::class, 'generarPdf'])->name('pdf');
    });

    Route::prefix('ventas')->name('ventas.')->group(function () {
        Route::get('/', [VentaController::class, 'index'])->name('index');
        Route::post('/', [VentaController::class, 'store'])->name('store');
        Route::put('/{venta}', [VentaController::class, 'update'])->name('update');
        Route::delete('/{venta}', [VentaController::class, 'destroy'])->name('destroy');

        Route::post('/{venta}/generar-contrato', [VentaController::class, 'generarContrato'])->name('generar-contrato');
        Route::post('/{venta}/copiar', [VentaController::class, 'copiar'])->name('copiar');
        Route::get('/{venta}/pdf', [VentaController::class, 'generarPdf'])->name('pdf');
    });

    Route::prefix('contabilidad')->name('contabilidad.')->group(function () {
        Route::get('/ingresos', [ContabilidadController::class, 'ingresos'])
            ->name('ingresos.index');
        Route::get('/ingresos/pdf', [ContabilidadController::class, 'ingresosPdf'])
            ->name('ingresos.pdf');

        Route::get('/egresos', [ContabilidadController::class, 'egresos'])
            ->name('egresos.index');
        Route::get('/egresos/pdf', [ContabilidadController::class, 'egresosPdf'])
            ->name('egresos.pdf');

        Route::get('/concentrado', [ContabilidadController::class, 'concentrado'])
            ->name('concentrado.index');
        Route::post('/concentrado/guardar-mes', [ContabilidadController::class, 'guardarConcentradoMes'])
            ->name('concentrado.guardar-mes');
        Route::get('/concentrado/pdf', [ContabilidadController::class, 'concentradoPdf'])
            ->name('concentrado.pdf');

        Route::get('/iva-pagado', [ContabilidadController::class, 'ivaPagado'])
            ->name('iva-pagado.index');
        Route::get('/iva-pagado/pdf', [ContabilidadController::class, 'ivaPagadoPdf'])
            ->name('iva-pagado.pdf');
    });

    Route::prefix('importaciones')->name('importaciones.')->group(function () {
        Route::get('/', [ImportacionController::class, 'index'])->name('index');
        Route::post('/', [ImportacionController::class, 'store'])->name('store');
        Route::post('/{importacion}', [ImportacionController::class, 'update'])->name('update');
        Route::delete('/{importacion}', [ImportacionController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('logistica')->name('logistica.')->group(function () {
        // Scouting
        Route::prefix('scouting')->name('scouting.')->group(function () {
            Route::get('/', [ScoutingController::class, 'index'])->name('index');
            Route::post('/', [ScoutingController::class, 'store'])->name('store');
            Route::post('/{scouting}', [ScoutingController::class, 'update'])->name('update');
            Route::patch('/{scouting}/estatus', [ScoutingController::class, 'updateStatus'])->name('status');
            Route::delete('/{scouting}', [ScoutingController::class, 'destroy'])->name('destroy');
    
            // Campo Técnico dentro de Scouting -> /logistica/scouting/asignaciones/{asignacion}/observacion
            Route::patch('/asignaciones/{asignacion}/observacion', [ScoutingController::class, 'guardarObservacionTecnico'])
                ->name('asignaciones.observacion');
        });
    
        // Diagrama de Logística -> /logistica/diagrama (logistica.diagrama.*)
        Route::get('/diagrama', [LogisticaDiagramaController::class, 'index'])->name('diagrama.index');
        Route::post('/diagrama', [LogisticaDiagramaController::class, 'store'])->name('diagrama.store');
        Route::delete('/diagrama/{diagrama}', [LogisticaDiagramaController::class, 'destroy'])->name('diagrama.destroy');

        // Diagrama de Logística (Gantt por Scouting)
        Route::get('/diagrama', [LogisticaDiagramaController::class, 'index'])->name('diagrama.index');
        Route::post('/diagrama/generar/{scouting}', [LogisticaDiagramaController::class, 'generarDesdeScouting'])->name('diagrama.generar');
        Route::post('/diagrama', [LogisticaDiagramaController::class, 'store'])->name('diagrama.store');
        Route::put('/diagrama/{diagrama}', [LogisticaDiagramaController::class, 'update'])->name('diagrama.update');
        Route::delete('/diagrama/{diagrama}', [LogisticaDiagramaController::class, 'destroy'])->name('diagrama.destroy');
    });

    Route::prefix('mantenimiento')->name('mantenimiento.')->group(function () {
        // Zonas de trabajo
        Route::resource('zonas', ZonaTrabajoController::class)->except(['show']);
    
        // Actividades rápidas (+ / -)
        Route::post('actividades', [MantenimientoController::class, 'storeActividad'])->name('actividades.store');
        Route::delete('actividades/{actividad}', [MantenimientoController::class, 'destroyActividad'])->name('actividades.destroy');
    
        // Mantenimiento principal
        Route::patch('{mantenimiento}/validar', [MantenimientoController::class, 'toggleValidar'])->name('validar');
        Route::resource('/', MantenimientoController::class)
            ->parameters(['' => 'mantenimiento'])
            ->except(['show']);
    });

    Route::prefix('intendencia')->name('intendencia.')->group(function () {
        Route::get('/', [IntendenciaController::class, 'index'])->name('index');
        Route::post('/', [IntendenciaController::class, 'store'])->name('store');
        Route::put('/{intendencia}', [IntendenciaController::class, 'update'])->name('update');
        Route::patch('/{intendencia}/completado', [IntendenciaController::class, 'toggleCompletado'])->name('completado');
        Route::delete('/{intendencia}', [IntendenciaController::class, 'destroy'])->name('destroy');
    });

    Route::middleware(['auth'])->prefix('servicios')->name('servicios.')->group(function () {
        Route::get('/', [ServicioController::class, 'index'])->name('index');
    
        Route::post('/ordenes', [ServicioController::class, 'storeOrden'])->name('ordenes.store');
        Route::put('/ordenes/{orden}', [ServicioController::class, 'updateOrden'])->name('ordenes.update');
        Route::delete('/ordenes/{orden}', [ServicioController::class, 'destroyOrden'])->name('ordenes.destroy');
    
        Route::post('/ordenes/{orden}/detalles', [ServicioController::class, 'storeDetalle'])->name('detalles.store');
        Route::delete('/ordenes/{orden}/detalles/{detalle}', [ServicioController::class, 'destroyDetalle'])->name('detalles.destroy');
    
        Route::post('/over-hold', [ServicioController::class, 'storeOverHold'])->name('overhold.store');
        Route::put('/over-hold/{overHold}', [ServicioController::class, 'updateOverHold'])->name('overhold.update');
        Route::delete('/over-hold/{overHold}', [ServicioController::class, 'destroyOverHold'])->name('overhold.destroy');
    });

    Route::middleware(['auth'])->prefix('capacitaciones')->name('capacitaciones.')->group(function () {
        Route::get('/', [CapacitacionController::class, 'index'])->name('index');
        Route::post('/', [CapacitacionController::class, 'store'])->name('store');
        Route::put('/{capacitacion}', [CapacitacionController::class, 'update'])->name('update');
        Route::delete('/{capacitacion}', [CapacitacionController::class, 'destroy'])->name('destroy');
    });

    Route::middleware(['auth'])->prefix('tecnicos')->name('tecnicos.')->group(function () {
        Route::get('/', [TecnicoController::class, 'index'])->name('index');
    
        Route::post('/categorias', [TecnicoController::class, 'storeCategoria'])->name('categorias.store');
        Route::put('/categorias/{categoria}', [TecnicoController::class, 'updateCategoria'])->name('categorias.update');
        Route::delete('/categorias/{categoria}', [TecnicoController::class, 'destroyCategoria'])->name('categorias.destroy');
    
        Route::post('/asignaciones', [TecnicoController::class, 'storeAsignacion'])->name('asignaciones.store');
        Route::put('/asignaciones/{asignacion}', [TecnicoController::class, 'updateAsignacion'])->name('asignaciones.update');
        Route::delete('/asignaciones/{asignacion}', [TecnicoController::class, 'destroyAsignacion'])->name('asignaciones.destroy');
    
        Route::put('/revisiones/{revision}', [TecnicoController::class, 'resolverRevision'])->name('revisiones.resolver');
    });

    Route::middleware(['auth'])->prefix('transporte')->name('transporte.')->group(function () {
        Route::get('/', [TransporteController::class, 'index'])->name('index');
    
        Route::post('/vehiculos', [TransporteController::class, 'storeVehiculo'])->name('vehiculos.store');
        Route::post('/vehiculos/{vehiculo}', [TransporteController::class, 'updateVehiculo'])->name('vehiculos.update');
        Route::delete('/vehiculos/{vehiculo}', [TransporteController::class, 'destroyVehiculo'])->name('vehiculos.destroy');
    
        Route::post('/inventarios', [TransporteController::class, 'storeInventario'])->name('inventarios.store');
        Route::put('/inventarios/{inventario}', [TransporteController::class, 'updateInventario'])->name('inventarios.update');
        Route::delete('/inventarios/{inventario}', [TransporteController::class, 'destroyInventario'])->name('inventarios.destroy');
    
        Route::post('/accesorios', [TransporteController::class, 'storeAccesorio'])->name('accesorios.store');
        Route::put('/accesorios/{accesorio}', [TransporteController::class, 'updateAccesorio'])->name('accesorios.update');
        Route::delete('/accesorios/{accesorio}', [TransporteController::class, 'destroyAccesorio'])->name('accesorios.destroy');
    
        Route::post('/bitacoras', [TransporteController::class, 'storeBitacora'])->name('bitacoras.store');
        Route::put('/bitacoras/{bitacora}', [TransporteController::class, 'updateBitacora'])->name('bitacoras.update');
        Route::delete('/bitacoras/{bitacora}', [TransporteController::class, 'destroyBitacora'])->name('bitacoras.destroy');
    
        Route::post('/mantenimientos', [TransporteController::class, 'storeMantenimiento'])->name('mantenimientos.store');
        Route::put('/mantenimientos/{mantenimiento}', [TransporteController::class, 'updateMantenimiento'])->name('mantenimientos.update');
        Route::delete('/mantenimientos/{mantenimiento}', [TransporteController::class, 'destroyMantenimiento'])->name('mantenimientos.destroy');
    
        Route::post('/bitacora-destinos', [TransporteController::class, 'storeBitacoraDestino'])->name('bitacora_destinos.store');
        Route::put('/bitacora-destinos/{bitacoraDestino}', [TransporteController::class, 'updateBitacoraDestino'])->name('bitacora_destinos.update');
        Route::delete('/bitacora-destinos/{bitacoraDestino}', [TransporteController::class, 'destroyBitacoraDestino'])->name('bitacora_destinos.destroy');
    });

    Route::middleware(['auth'])->prefix('direccion')->name('direccion.')->group(function () {
        Route::get('/', [DireccionController::class, 'index'])->name('index');
    });
});

require __DIR__.'/auth.php';
