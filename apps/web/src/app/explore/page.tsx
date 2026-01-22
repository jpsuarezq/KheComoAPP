'use client';

import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Restaurant } from '@/types/restaurant';
import { getNearbyRestaurants } from '@/services/supabase';

const Map = dynamic(() => import('@/components/Map'), {
    ssr: false,
    loading: () => <div className="h-full w-full bg-neutral-200 animate-pulse rounded-2xl flex items-center justify-center">Cargando mapa...</div>
});

export default function ExplorePage() {
    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [radius, setRadius] = useState<number>(5); // Default 5km
    const [mapCenter, setMapCenter] = useState<[number, number]>([7.1193, -73.1227]);
    const [searchCenter, setSearchCenter] = useState<[number, number]>([7.1193, -73.1227]);

    const categories = ['Todos', 'Comida Rápida', 'Oriental', 'Italiana', 'Mexicana', 'Carnes', 'Comida Típica', 'Café & Panadería', 'Otros'];

    useEffect(() => {
        const init = async () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const { latitude, longitude } = position.coords;
                        setMapCenter([latitude, longitude]);
                        setSearchCenter([latitude, longitude]);
                    },
                    () => {
                        console.log("Geolocation denied, using default center.");
                        loadRestaurants(searchCenter[0], searchCenter[1], selectedCategory, radius);
                    }
                );
            } else {
                loadRestaurants(searchCenter[0], searchCenter[1], selectedCategory, radius);
            }
        };
        init();
    }, []);

    // Effect to reload when category or radius or searchCenter changes
    useEffect(() => {
        loadRestaurants(searchCenter[0], searchCenter[1], selectedCategory === 'Todos' ? '' : selectedCategory, radius);
    }, [selectedCategory, radius, searchCenter]);

    async function loadRestaurants(lat: number, lng: number, cat?: string, rad?: number) {
        setLoading(true);
        try {
            const data = await getNearbyRestaurants(lat, lng, cat, (rad || 5) * 1000);
            setRestaurants(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        loadRestaurants(searchCenter[0], searchCenter[1], searchQuery, radius);
    };

    return (
        <div className="min-h-screen bg-neutral-100 pb-12">
            {/* Header Section */}
            <section className="gradient-brand py-16 px-4 mb-8">
                <div className="max-w-4xl mx-auto text-center">
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 drop-shadow-md">
                        Descubre los mejores sabores
                    </h1>
                    <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="¿Qué quieres comer hoy? (ej. Sushi, Hamburguesas...)"
                            className="w-full px-6 py-4 rounded-full shadow-2xl focus:outline-none focus:ring-2 focus:ring-brand-violet text-lg"
                        />
                        <button
                            type="submit"
                            className="absolute right-2 top-2 bg-brand-violet hover:bg-brand-purple text-white px-6 py-2 rounded-full font-semibold transition-all"
                        >
                            Buscar
                        </button>
                    </form>
                </div>
            </section>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row gap-8 mb-12">
                    {/* Map Section - Mobile first, then desktop side */}
                    <div className="w-full lg:w-1/2 h-[400px] lg:h-[600px] sticky top-24 order-1 lg:order-2">
                        <div className="h-full w-full rounded-2xl shadow-xl overflow-hidden border-4 border-white relative">
                            <Map restaurants={restaurants} center={mapCenter} />

                            {/* "Search in this area" button overlay on map */}
                            <button
                                onClick={() => setSearchCenter(mapCenter)}
                                className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[400] bg-white text-brand-violet px-6 py-3 rounded-full shadow-2xl font-bold flex items-center gap-2 hover:bg-neutral-50 transition-all border-2 border-brand-violet"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                Buscar en esta zona
                            </button>
                        </div>
                    </div>

                    {/* Restaurants List */}
                    <main className="w-full lg:w-1/2 order-2 lg:order-1">
                        {/* Filters Bar */}
                        <div className="flex flex-col gap-6 mb-8">
                            <div className="flex flex-wrap gap-2">
                                {categories.map((cat) => (
                                    <button
                                        key={cat}
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${(selectedCategory === cat || (cat === 'Todos' && !selectedCategory))
                                            ? 'bg-brand-violet text-white shadow-lg scale-105'
                                            : 'bg-white text-neutral-600 hover:bg-neutral-50 border border-neutral-200'
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>

                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200 flex flex-col sm:flex-row items-center gap-6">
                                <div className="flex-1 w-full">
                                    <label className="text-sm font-bold text-neutral-700 mb-2 block">
                                        Radio de búsqueda: <span className="text-brand-violet">{radius} km</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="1"
                                        max="50"
                                        value={radius}
                                        onChange={(e) => setRadius(parseInt(e.target.value))}
                                        className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-brand-violet"
                                    />
                                </div>
                                <div className="text-sm text-neutral-500 italic shrink-0">
                                    Mostrando restaurantes en un radio de {radius}km
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-neutral-900">
                                {restaurants.length} {restaurants.length === 1 ? 'Restaurante' : 'Restaurantes'} encontrados
                            </h2>
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 gap-6">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="card h-48 animate-pulse bg-neutral-200"></div>
                                ))}
                            </div>
                        ) : restaurants.length === 0 ? (
                            <div className="card p-12 text-center bg-white rounded-2xl shadow-sm border border-dashed border-neutral-300">
                                <div className="text-4xl mb-4">📍</div>
                                <h3 className="text-xl font-bold text-neutral-800 mb-2">No se encontraron resultados</h3>
                                <p className="text-neutral-500 mb-6">Prueba ampliando el radio de búsqueda o seleccionando otra categoría.</p>
                                <button
                                    onClick={() => setRadius(20)}
                                    className="bg-brand-violet text-white px-6 py-2 rounded-full font-semibold hover:bg-brand-purple transition-all"
                                >
                                    Ampliar radio a 20km
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6">
                                {restaurants.map((restaurant, index) => (
                                    <div key={restaurant.id} className="card overflow-hidden group flex flex-col sm:flex-row hover:border-brand-violet transition-all relative">
                                        {/* Ranking Badge */}
                                        <div className="absolute top-4 left-4 z-10 bg-brand-violet text-white w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-lg">
                                            {index + 1}
                                        </div>

                                        <div className="w-full sm:w-48 h-48 bg-neutral-200 relative shrink-0">
                                            <img
                                                src={`https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=400&auto=format&fit=crop`}
                                                alt={restaurant.name}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                            {restaurant.is_premium && (
                                                <span className="absolute top-4 right-4 bg-brand-orange text-white text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                                                    Premium
                                                </span>
                                            )}
                                        </div>
                                        <div className="p-6 flex-1">
                                            <div className="flex justify-between items-start mb-2">
                                                <h2 className="text-xl font-bold text-neutral-900 group-hover:text-brand-violet transition-colors pl-8">
                                                    {restaurant.name}
                                                </h2>
                                                <div className="flex items-center text-brand-orange">
                                                    <span className="font-bold mr-1">{restaurant.avg_rating}</span>
                                                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                                                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                                                    </svg>
                                                </div>
                                            </div>
                                            <p className="text-sm text-neutral-600 mb-4">{restaurant.category}</p>
                                            <div className="flex items-center text-xs text-neutral-500 mb-4">
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                {restaurant.address}
                                            </div>
                                            <button
                                                onClick={() => {
                                                    if (restaurant.latitude && restaurant.longitude) {
                                                        // Force a small state change to trigger useEffect in ChangeView if coordinates are the same
                                                        setMapCenter([restaurant.latitude + (Math.random() * 0.0000001), restaurant.longitude]);
                                                    }
                                                }}
                                                className="text-brand-violet text-sm font-bold hover:underline"
                                            >
                                                Ver en mapa
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
