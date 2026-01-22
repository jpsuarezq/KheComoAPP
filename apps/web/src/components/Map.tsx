'use client';

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Restaurant } from '@/types/restaurant';
import { useEffect } from 'react';

// Custom icon generator for markers with numbers
const createNumberIcon = (number: number) => {
    return L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="
            background-color: #9B4DCA; 
            color: white; 
            border-radius: 50%; 
            width: 32px; 
            height: 32px; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            border: 2px solid white; 
            font-weight: bold; 
            font-size: 14px; 
            font-family: Arial, sans-serif;
            box-shadow: 0 3px 6px rgba(0,0,0,0.3);
            text-align: center;
            line-height: 28px;
        ">${number}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
    });
};

interface MapProps {
    restaurants: Restaurant[];
    center: [number, number];
    activeRestaurantId?: string;
}

function ChangeView({ center }: { center: [number, number] }) {
    const map = useMap();
    useEffect(() => {
        if (center[0] !== 0 && center[1] !== 0) {
            map.flyTo(center, 15, {
                duration: 1.5
            });
        }
    }, [center, map]);
    return null;
}

export default function Map({ restaurants, center, activeRestaurantId }: MapProps) {
    return (
        <MapContainer
            center={center}
            zoom={13}
            style={{ height: '100%', width: '100%', borderRadius: '1rem' }}
            scrollWheelZoom={true}
        >
            <ChangeView center={center} />
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {restaurants.map((restaurant, index) => (
                restaurant.latitude && restaurant.longitude && (
                    <Marker
                        key={restaurant.id}
                        position={[restaurant.latitude, restaurant.longitude]}
                        icon={createNumberIcon(index + 1)}
                    >
                        <Popup>
                            <div className="p-2 min-w-[150px]">
                                <h3 className="font-bold text-neutral-900">{restaurant.name}</h3>
                                <p className="text-xs text-neutral-500 mb-1">{restaurant.category}</p>
                                <div className="flex items-center text-brand-orange font-bold">
                                    <span className="mr-1">⭐ {restaurant.avg_rating}</span>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                )
            ))}
        </MapContainer>
    );
}
