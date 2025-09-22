
'use client';

import { useState } from 'react';
import Map, { Marker, Popup } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MapPin, X } from 'lucide-react';
import type { Business } from '@/lib/data';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

interface BusinessesMapProps {
    businesses: Business[];
}

export default function BusinessesMap({ businesses }: BusinessesMapProps) {
    const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);

    const validBusinesses = businesses.filter(b => b.latitude && b.longitude);

    // Calculate center of map
    const latitudes = validBusinesses.map(b => b.latitude);
    const longitudes = validBusinesses.map(b => b.longitude);
    const avgLatitude = latitudes.length > 0 ? latitudes.reduce((a, b) => a + b) / latitudes.length : 17.0608;
    const avgLongitude = longitudes.length > 0 ? longitudes.reduce((a, b) => a + b) / longitudes.length : -96.725;
    
    return (
        <Map
            key={`${avgLatitude}-${avgLongitude}-${validBusinesses.length}`}
            mapboxAccessToken={MAPBOX_TOKEN}
            initialViewState={{
                longitude: avgLongitude,
                latitude: avgLatitude,
                zoom: 10
            }}
            style={{width: '100%', height: '100%'}}
            mapStyle="mapbox://styles/mapbox/streets-v11"
            className="rounded-lg"
        >
            {validBusinesses.map(business => (
                <Marker 
                    key={business.id}
                    longitude={business.longitude} 
                    latitude={business.latitude} 
                    anchor="bottom"
                    onClick={(e) => {
                        e.originalEvent.stopPropagation();
                        setSelectedBusiness(business);
                    }}
                >
                    <MapPin className="h-8 w-8 text-primary fill-primary/70 cursor-pointer" />
                </Marker>
            ))}

            {selectedBusiness && (
                <Popup
                    longitude={selectedBusiness.longitude}
                    latitude={selectedBusiness.latitude}
                    onClose={() => setSelectedBusiness(null)}
                    closeOnClick={false}
                    anchor="top"
                    offset={25}
                >
                    <div className="p-2">
                        <h4 className="font-bold">{selectedBusiness.name}</h4>
                        <p className="text-sm text-muted-foreground">{selectedBusiness.category}</p>
                        <Button asChild size="sm" className="mt-2 w-full">
                            <Link href={`/directorio/${selectedBusiness.id}`}>
                                Ver Ficha
                            </Link>
                        </Button>
                    </div>
                </Popup>
            )}
        </Map>
    );
}

