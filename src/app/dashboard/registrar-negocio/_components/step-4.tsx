
'use client';

import { useFormContext, useWatch } from 'react-hook-form';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { regions, municipalities } from '@/lib/data';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import Map, { Marker } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MapPin } from 'lucide-react';
import { useCallback, useState } from 'react';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

export default function Step4({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control, setValue, getValues } = useFormContext<BusinessFormData>();
  const selectedRegion = useWatch({ control, name: 'region' });
  const [marker, setMarker] = useState({
    latitude: getValues('latitude') || 17.0608,
    longitude: getValues('longitude') || -96.725,
  });

  const availableMunicipalities = selectedRegion
    ? municipalities.filter((m) => m.regionId === selectedRegion)
    : [];

  const handleMapClick = useCallback((event: any) => {
    const { lng, lat } = event.lngLat;
    setMarker({
        longitude: lng,
        latitude: lat,
    });
    setValue('longitude', lng, { shouldValidate: true });
    setValue('latitude', lat, { shouldValidate: true });
  }, [setValue]);

  return (
    <div className="space-y-6">
      <FormField
        control={control}
        name="region"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Región</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona la región de tu negocio" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {regions.map((region) => (
                  <SelectItem key={region.id} value={region.id}>
                    {region.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormDescription>
              Las 8 regiones geográficas y culturales de Oaxaca.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="municipality"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Municipio</FormLabel>
            <Select
              onValueChange={field.onChange}
              defaultValue={field.value}
              disabled={!selectedRegion}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un municipio" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {availableMunicipalities.map((municipality) => (
                  <SelectItem key={municipality.id} value={municipality.id}>
                    {municipality.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormDescription>
              El municipio donde se encuentra tu negocio.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="address"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Dirección</FormLabel>
            <FormControl>
              <Input
                placeholder="Calle, número, colonia y código postal"
                {...field}
              />
            </FormControl>
            <FormDescription>
              Proporciona la dirección completa para que los clientes te encuentren fácilmente.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
        
      <div>
        <FormLabel>Ubica tu negocio en el mapa</FormLabel>
        <FormDescription className="mb-2">
            Haz clic en el mapa para colocar un pin en la ubicación exacta de tu negocio.
        </FormDescription>
        <div className="h-96 w-full rounded-md overflow-hidden relative">
            <Map
                mapboxAccessToken={MAPBOX_TOKEN}
                initialViewState={{
                    longitude: marker.longitude,
                    latitude: marker.latitude,
                    zoom: 13
                }}
                mapStyle="mapbox://styles/mapbox/streets-v11"
                onClick={handleMapClick}
                style={{width: '100%', height: '100%'}}
            >
                <Marker longitude={marker.longitude} latitude={marker.latitude} anchor="bottom" >
                    <MapPin className="h-8 w-8 text-primary fill-primary/70" />
                </Marker>
            </Map>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-2">
             <FormField
                control={control}
                name="latitude"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Latitud</FormLabel>
                        <FormControl><Input {...field} readOnly /></FormControl>
                    </FormItem>
                )}
             />
             <FormField
                control={control}
                name="longitude"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Longitud</FormLabel>
                        <FormControl><Input {...field} readOnly /></FormControl>
                    </FormItem>
                )}
             />
        </div>
         <FormMessage>{getValues('latitude') === 0 && 'Debes seleccionar una ubicación en el mapa.'}</FormMessage>
      </div>
    </div>
  );
}
