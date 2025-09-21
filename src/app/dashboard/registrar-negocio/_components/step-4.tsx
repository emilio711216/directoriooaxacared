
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

export default function Step4({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control } = useFormContext<BusinessFormData>();
  const selectedRegion = useWatch({ control, name: 'region' });

  const availableMunicipalities = selectedRegion
    ? municipalities.filter((m) => m.regionId === selectedRegion)
    : [];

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
    </div>
  );
}
