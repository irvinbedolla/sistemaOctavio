import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    LogIn,
    ArrowLeft,
    ShieldCheck,
} from 'lucide-react';

export default function Login({ status, canResetPassword }) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    useEffect(() => {
        return () => {
            reset('password');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    return (
        <div className="min-h-screen bg-[#f4f6f9] flex flex-col">
            <Head title="Iniciar Sesión - AV Rentals" />

            {/* Barra superior mínima */}
            <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-[#0277bd] transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Volver al inicio
                </Link>
            </div>

            {/* Contenedor centrado */}
            <div className="flex-1 flex items-center justify-center px-4 py-8">
                <div className="w-full max-w-md bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden">
                    {/* Encabezado de marca */}
                    <div className="bg-gradient-to-br from-[#0277bd] to-[#01579b] px-6 py-7 text-center text-white">
                        <div className="inline-flex items-center justify-center bg-white text-[#0277bd] font-extrabold px-4 py-1.5 rounded-lg text-base tracking-wider shadow-sm mb-3">
                            AV RENTALS
                        </div>
                        <h1 className="text-xl font-bold tracking-tight">
                            Sistema Integral
                        </h1>
                        <p className="text-xs text-sky-100 mt-1">
                            Ingresa tus credenciales para acceder al panel
                        </p>
                    </div>

                    {/* Formulario */}
                    <div className="p-6 sm:p-8">
                        {status && (
                            <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                                {status}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-xs font-bold uppercase text-gray-700 mb-1"
                                >
                                    Correo electrónico
                                </label>
                                <div className="relative">
                                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={data.email}
                                        autoComplete="username"
                                        autoFocus
                                        required
                                        placeholder="usuario@empresa.com"
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="block w-full pl-10 pr-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-800 focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                </div>
                                {errors.email && (
                                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-bold uppercase text-gray-700 mb-1"
                                >
                                    Contraseña
                                </label>
                                <div className="relative">
                                    <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={data.password}
                                        autoComplete="current-password"
                                        required
                                        placeholder="••••••••"
                                        onChange={(e) => setData('password', e.target.value)}
                                        className="block w-full pl-10 pr-10 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-800 focus:border-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        tabIndex={-1}
                                        title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-1 text-xs text-red-600">{errors.password}</p>
                                )}
                            </div>

                            <div className="flex items-center justify-between pt-1">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="remember"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="rounded border-gray-300 text-[#0277bd] focus:ring-[#0277bd]"
                                    />
                                    <span className="text-xs text-gray-600 font-medium">
                                        Recordarme
                                    </span>
                                </label>

                                {canResetPassword && (
                                    <Link
                                        href={route('password.request')}
                                        className="text-xs font-semibold text-[#0277bd] hover:text-[#01579b] hover:underline"
                                    >
                                        ¿Olvidaste tu contraseña?
                                    </Link>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-[#0277bd] text-white py-2.5 px-4 rounded-lg text-sm font-bold hover:bg-[#01579b] transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                <LogIn className="w-4 h-4" />
                                {processing ? 'Ingresando...' : 'Iniciar Sesión'}
                            </button>
                        </form>

                        <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#0277bd]/70" />
                            <span>Acceso restringido para personal autorizado</span>
                        </div>
                    </div>
                </div>
            </div>

            <footer className="py-4 text-center text-xs text-gray-400">
                © {new Date().getFullYear()} AV Rentals · Sistema Integral
            </footer>
        </div>
    );
}