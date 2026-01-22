'use client';

import { useState, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import {
    TrendingUp, Users, Star, Coins, ArrowUpRight,
    MessageCircle, Calendar, Filter
} from 'lucide-react';

// Mock data for initial visualization
const reviewsData = [
    { name: 'Lun', reviews: 4 },
    { name: 'Mar', reviews: 7 },
    { name: 'Mie', reviews: 5 },
    { name: 'Jue', reviews: 12 },
    { name: 'Vie', reviews: 18 },
    { name: 'Sab', reviews: 25 },
    { name: 'Dom', reviews: 20 },
];

const sentimentData = [
    { name: 'Positivo', value: 70, color: '#10B981' },
    { name: 'Neutral', value: 20, color: '#F59E0B' },
    { name: 'Negativo', value: 10, color: '#EF4444' },
];

export default function BusinessDashboard() {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Dashboard de Negocio</h1>
                        <p className="text-slate-500">Analíticas para "La Pizzería de Mario"</p>
                    </div>
                    <div className="flex gap-3">
                        <button className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
                            <Calendar className="w-4 h-4" />
                            Últimos 7 días
                        </button>
                        <button className="flex items-center gap-2 bg-violet-600 text-white px-5 py-2 rounded-xl hover:bg-violet-700 transition-all shadow-md shadow-violet-200">
                            <ArrowUpRight className="w-4 h-4" />
                            Activar Boost
                        </button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard
                        title="Vistas Totales"
                        value="1,284"
                        change="+12.5%"
                        icon={<Users className="w-6 h-6 text-blue-600" />}
                        bgColor="bg-blue-50"
                    />
                    <StatCard
                        title="Nuevas Reseñas"
                        value="48"
                        change="+24.2%"
                        icon={<MessageCircle className="w-6 h-6 text-violet-600" />}
                        bgColor="bg-violet-50"
                    />
                    <StatCard
                        title="Rating Promedio"
                        value="4.8"
                        change="+0.2"
                        icon={<Star className="w-6 h-6 text-orange-500" />}
                        bgColor="bg-orange-50"
                    />
                    <StatCard
                        title="Coins Generados"
                        value="480"
                        change="+150"
                        icon={<Coins className="w-6 h-6 text-amber-500" />}
                        bgColor="bg-amber-50"
                    />
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Activity Chart */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-slate-900 text-lg">Actividad de Reseñas</h3>
                            <TrendingUp className="text-emerald-500 w-5 h-5" />
                        </div>
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={reviewsData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="reviews"
                                        stroke="#7c3aed"
                                        strokeWidth={4}
                                        dot={{ fill: '#7c3aed', strokeWidth: 2, r: 6 }}
                                        activeDot={{ r: 8, strokeWidth: 0 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Sentiment Analysis */}
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                        <h3 className="font-bold text-slate-900 text-lg mb-6">Análisis de Sentimiento</h3>
                        <div className="h-64 w-full relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={sentimentData}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={8}
                                        dataKey="value"
                                    >
                                        {sentimentData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                                <span className="text-2xl font-bold text-slate-900">70%</span>
                                <span className="text-xs text-slate-500 uppercase font-semibold">Positivo</span>
                            </div>
                        </div>
                        <div className="space-y-3 mt-4">
                            {sentimentData.map((item) => (
                                <div key={item.name} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                        <span className="text-sm text-slate-600">{item.name}</span>
                                    </div>
                                    <span className="text-sm font-bold text-slate-900">{item.value}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Top Feedback */}
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                        <h3 className="font-bold text-slate-900 text-lg mb-4">Feedback Popular (IA)</h3>
                        <div className="flex flex-wrap gap-2">
                            {['Masa crujiente', 'Servicio rápido', 'Buena música', 'Precios acordes', 'Personal amable', 'Limpio'].map(tag => (
                                <span key={tag} className="bg-slate-50 text-slate-600 px-3 py-1.5 rounded-full text-sm font-medium border border-slate-100 hover:bg-slate-100 transition-colors cursor-default">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Recent Promotion */}
                    <div className="bg-gradient-to-br from-violet-600 to-indigo-700 p-6 rounded-3xl shadow-lg text-white relative overflow-hidden group">
                        <div className="relative z-10">
                            <h3 className="text-xl font-bold mb-2">¡Llega a más personas!</h3>
                            <p className="text-white/80 mb-4 text-sm max-w-[240px]">Los restaurantes con Boost activo aparecen un 40% más en las búsquedas locales.</p>
                            <button className="bg-white text-violet-600 px-6 py-2.5 rounded-xl font-bold text-sm hover:scale-105 transition-all shadow-md">
                                Ver Planes Premium
                            </button>
                        </div>
                        <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform">
                            <ArrowUpRight className="w-24 h-24" />
                        </div>
                        <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, change, icon, bgColor }: any) {
    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4 transition-all hover:translate-y-[-2px]">
            <div className={`p-3 rounded-2xl ${bgColor}`}>
                {icon}
            </div>
            <div>
                <p className="text-slate-500 text-sm font-medium">{title}</p>
                <div className="flex items-baseline gap-2">
                    <h4 className="text-2xl font-bold text-slate-900">{value}</h4>
                    <span className="text-emerald-500 text-xs font-bold">{change}</span>
                </div>
            </div>
        </div>
    );
}
