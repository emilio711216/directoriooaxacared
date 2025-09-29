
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
import Map, { Marker, useControl } from 'react-map-gl';
import MapboxGeocoder, { type GeocoderOptions } from '@mapbox/mapbox-gl-geocoder';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';
import { MapPin } from 'lucide-react';
import { useCallback } from 'react';
import type { ControlPosition } from 'react-map-gl';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

// Componente para el Geocoder
function GeocoderControl(props: Omit<GeocoderOptions, 'accessToken' | 'mapboxgl' | 'marker'> & {
  mapboxAccessToken: string;
  position: ControlPosition;
  onResult: (e: any) => void;
}) {
  const geocoder = useControl<MapboxGeocoder>(
    () => {
      const ctrl = new MapboxGeocoder({
        ...props,
        marker: false,
        accessToken: props.mapboxAccessToken,
      });
      ctrl.on('result', props.onResult);
      return ctrl;
    },
    {
      position: props.position,
    }
  );

  return null;
}

export default function Step4({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control, setValue, getValues } = useFormContext<BusinessFormData>();
  const selectedRegion = useWatch({ control, name: 'location.region' });
  const coords = useWatch({ control, name: ['location.lat', 'location.lng'] });
  const [latitude, longitude] = coords;

  const availableMunicipalities = selectedRegion
    ? municipalities.filter((m) => m.regionId === selectedRegion)
    : [];

  const handleResult = useCallback(
    (e: any) => {
      const { result } = e;
      const location = result?.geometry?.coordinates;
      if (location) {
        setValue('location.lng', location[0], { shouldValidate: true });
        setValue('location.lat', location[1], { shouldValidate: true });
        setValue('location.address', result.place_name, { shouldValidate: true });
      }
    },
    [setValue]
  );
  
  const handleMapClick = useCallback((event: any) => {
    const { lng, lat } = event.lngLat;
    setValue('location.lng', lng, { shouldValidate: true });
    setValue('location.lat', lat, { shouldValidate: true });
  }, [setValue]);

  return (
    <div className="space-y-6">
      <FormField
        control={control}
        name="location.region"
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
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="location.municipality"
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
            <FormMessage />
          </FormItem>
        )}
      />
        
      <div>
        <FormLabel>Ubicación del Negocio</FormLabel>
        <FormDescription className="mb-2">
            Busca tu dirección o coloca un pin en el mapa. La dirección de texto se actualizará automáticamente.
        </FormDescription>
        <div className="h-[450px] w-full rounded-md overflow-hidden relative">
            <Map
                mapboxAccessToken={MAPBOX_TOKEN}
                key={`${latitude}-${longitude}`}
                initialViewState={{
                    longitude: longitude || -96.725,
                    latitude: latitude || 17.0608,
                    zoom: 13
                }}
                mapStyle="mapbox://styles/mapbox/streets-v11"
                onClick={handleMapClick}
                style={{width: '100%', height: '100%'}}
            >
                <GeocoderControl
                  mapboxAccessToken={MAPBOX_TOKEN!}
                  position="top-left"
                  onResult={handleResult}
                  placeholder="Busca tu dirección aquí"
                  countries="MX"
                  bbox={[-98.56, 15.65, -95.16, 18.65]} // Bounding box para Oaxaca
                />
                
                {latitude && longitude && (
                    <Marker longitude={longitude} latitude={latitude} anchor="bottom" draggable onDragEnd={(e) => {
                         const { lng, lat } = e.lngLat;
                         setValue('location.lng', lng);
                         setValue('location.lat', lat);
                    }}>
                        <MapPin className="h-8 w-8 text-primary fill-primary/70" />
                    </Marker>
                )}
            </Map>
        </div>

        <FormField
            control={control}
            name="location.address"
            render={({ field }) => (
            <FormItem className="mt-4">
                <FormLabel>Dirección de Texto</FormLabel>
                <FormControl>
                <Input
                    placeholder="La dirección completa aparecerá aquí..."
                    {...field}
                />
                </FormControl>
                <FormDescription>
                    Esta es la dirección que se mostrará en tu perfil de negocio.
                </FormDescription>
                <FormMessage />
            </FormItem>
            )}
      />
        <FormMessage>{getValues('location.lat') === 0 && 'Debes seleccionar una ubicación en el mapa.'}</FormMessage>
      </div>
    </div>
  );
}
