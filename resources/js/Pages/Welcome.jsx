import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    CalendarRange,
    ShoppingBag,
    Send,
    LogIn,
    LayoutDashboard,
    CheckCircle2,
    Speaker,
    MonitorPlay,
    Lightbulb,
} from 'lucide-react';

export default function Welcome({ auth }) {
    const [form, setForm] = useState({
        tipo: 'Renta',
        nombre: '',
        telefono: '',
        correo: '',
        fecha_evento: '',
        ciudad: '',
        mensaje: '',
    });
    const [enviado, setEnviado] = useState(false);

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Arma el mensaje listo para WhatsApp (cambia el número por el de tu empresa)
        const numeroWhatsApp = '524430000000';
        const texto = [
            `Hola, solicito una cotización de *${form.tipo}*:`,
            `• Nombre: ${form.nombre}`,
            `• Teléfono: ${form.telefono}`,
            form.correo ? `• Correo: ${form.correo}` : null,
            form.fecha_evento ? `• Fecha evento: ${form.fecha_evento}` : null,
            form.ciudad ? `• Ciudad / Lugar: ${form.ciudad}` : null,
            `• Equipo / Detalles: ${form.mensaje}`,
        ]
            .filter(Boolean)
            .join('\n');

        setEnviado(true);
        window.open(
            `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(texto)}`,
            '_blank'
        );
    };

    return (
        <div className="min-h-screen bg-[#f4f6f9] flex flex-col">
            <Head title="Cotizar Renta y Venta de Equipo - AV Rentals" />

            {/* NAVBAR SUPERIOR */}
            <header className="bg-white border-b border-gray-200 shadow-xs sticky top-0 z-20">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-[#0277bd] text-white font-extrabold px-3 py-1.5 rounded-md text-sm tracking-wider">
                            AV RENTALS
                        </div>
                        <span className="hidden sm:inline text-sm font-medium text-gray-500">
                            Renta y Venta de Equipo
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        {auth?.user ? (
                            <Link
                                href={route('dashboard')}
                                className="inline-flex items-center gap-2 bg-[#0277bd] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#01579b] transition-colors"
                            >
                                <LayoutDashboard className="w-4 h-4" />
                                Ir al Sistema
                            </Link>
                        ) : (
                            <Link
                                href={route('login')}
                                className="inline-flex items-center gap-2 border border-[#0277bd] text-[#0277bd] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-sky-50 transition-colors"
                            >
                                <LogIn className="w-4 h-4" />
                                Iniciar Sesión
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            {/* CONTENIDO PRINCIPAL */}
            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 lg:py-14">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* COLUMNA IZQUIERDA: PRESENTACIÓN */}
                    <div className="lg:col-span-6 space-y-6">
                        <span className="inline-block bg-sky-100 text-[#01579b] text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                            Atención a eventos y proyectos
                        </span>

                        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
                            Cotiza equipo en{' '}
                            <span className="text-[#0277bd]">renta o venta</span>{' '}
                            de forma rápida
                        </h1>

                        <p className="text-gray-600 text-base leading-relaxed">
                            Audio profesional, video, iluminación y estructuras para eventos
                            corporativos, sociales e instalaciones. Envíanos los datos de tu
                            solicitud y te respondemos con disponibilidad y presupuesto.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                                <Speaker className="w-6 h-6 text-[#0277bd] mb-2" />
                                <h3 className="text-sm font-bold text-gray-800">Audio</h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Sistemas line array, consolas y microfonía.
                                </p>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                                <MonitorPlay className="w-6 h-6 text-[#0277bd] mb-2" />
                                <h3 className="text-sm font-bold text-gray-800">Video</h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Pantallas LED, proyectores y switches.
                                </p>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                                <Lightbulb className="w-6 h-6 text-[#0277bd] mb-2" />
                                <h3 className="text-sm font-bold text-gray-800">Iluminación</h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Cabezas móviles, arquitectónica y escenarios.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* COLUMNA DERECHA: FORMULARIO DE COTIZACIÓN */}
                    <div className="lg:col-span-6">
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-md p-6 sm:p-8">
                            <h2 className="text-xl font-bold text-gray-900 mb-1">
                                Solicitar Cotización
                            </h2>
                            <p className="text-xs text-gray-500 mb-5">
                                Completa los datos básicos para preparar tu presupuesto.
                            </p>

                            {/* Selector Renta / Venta */}
                            <div className="grid grid-cols-2 gap-2 mb-5">
                                <button
                                    type="button"
                                    onClick={() => handleChange('tipo', 'Renta')}
                                    className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold border transition-colors ${
                                        form.tipo === 'Renta'
                                            ? 'bg-[#0277bd] text-white border-[#0277bd]'
                                            : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                    }`}
                                >
                                    <CalendarRange className="w-4 h-4" />
                                    Renta
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleChange('tipo', 'Venta')}
                                    className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold border transition-colors ${
                                        form.tipo === 'Venta'
                                            ? 'bg-[#0277bd] text-white border-[#0277bd]'
                                            : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                    }`}
                                >
                                    <ShoppingBag className="w-4 h-4" />
                                    Venta
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">
                                            Nombre o Empresa *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={form.nombre}
                                            onChange={(e) => handleChange('nombre', e.target.value)}
                                            placeholder="Ej: Juan Pérez"
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">
                                            Teléfono / WhatsApp *
                                        </label>
                                        <input
                                            type="tel"
                                            required
                                            value={form.telefono}
                                            onChange={(e) => handleChange('telefono', e.target.value)}
                                            placeholder="Ej: 443 123 4567"
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">
                                            Correo electrónico
                                        </label>
                                        <input
                                            type="email"
                                            value={form.correo}
                                            onChange={(e) => handleChange('correo', e.target.value)}
                                            placeholder="correo@ejemplo.com"
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase text-gray-700">
                                            {form.tipo === 'Renta' ? 'Fecha del Evento' : 'Fecha Estimada'}
                                        </label>
                                        <input
                                            type="date"
                                            value={form.fecha_evento}
                                            onChange={(e) => handleChange('fecha_evento', e.target.value)}
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase text-gray-700">
                                        Ciudad o Lugar
                                    </label>
                                    <input
                                        type="text"
                                        value={form.ciudad}
                                        onChange={(e) => handleChange('ciudad', e.target.value)}
                                        placeholder="Ej: Morelia, Salón / Auditorio"
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase text-gray-700">
                                        Equipo o detalles de tu solicitud *
                                    </label>
                                    <textarea
                                        rows="3"
                                        required
                                        value={form.mensaje}
                                        onChange={(e) => handleChange('mensaje', e.target.value)}
                                        placeholder="Describe qué equipo necesitas, cantidades o tipo de evento..."
                                        className="mt-1 block w-full rounded-lg border-gray-300 text-sm focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="w-full inline-flex items-center justify-center gap-2 bg-[#0277bd] text-white py-2.5 px-4 rounded-lg text-sm font-bold hover:bg-[#01579b] transition-colors shadow-xs"
                                >
                                    <Send className="w-4 h-4" />
                                    Enviar Solicitud de {form.tipo}
                                </button>

                                {enviado && (
                                    <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                                        Listo, se abrió tu solicitud con los datos capturados.
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            </main>

            {/* FOOTER */}
            <footer className="bg-white border-t border-gray-200 py-4 text-center text-xs text-gray-400">
                © {new Date().getFullYear()} AV Rentals · Sistema Integral
            </footer>
        </div>
    );
}