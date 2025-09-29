
'use client';

import Map, { Marker } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MapPin } from 'lucide-react';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

interface BusinessMapProps {
    latitude: number;
    longitude: number;
}

export default function BusinessMap({ latitude, longitude }: BusinessMapProps) {
    if (!latitude || !longitude || !MAPBOX_TOKEN) {
        return (
            <div className="h-full w-full bg-muted flex items-center justify-center">
                <p className="text-muted-foreground text-center p-4">La ubicación no está disponible o la clave del mapa no está configurada.</p>
            </div>
        );
    }
    
    return (
        <Map
            mapboxAccessToken={MAPBOX_TOKEN}
            initialViewState={{
                longitude: longitude,
                latitude: latitude,
                zoom: 15
            }}
            style={{width: '100%', height: '100%'}}
            mapStyle="mapbox://styles/mapbox/streets-v11"
        >
            <Marker longitude={longitude} latitude={latitude} anchor="bottom">
                <MapPin className="h-8 w-8 text-primary fill-primary/70" />
            </Marker>
        </Map>
    );
}
