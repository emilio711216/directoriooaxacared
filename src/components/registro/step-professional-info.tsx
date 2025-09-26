
'use client';

import { useFormContext, useWatch } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AlertTriangle } from 'lucide-react';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';

export default function StepProfessionalInfo() {
  const { control } = useFormContext<BusinessFormData>();
  const isPasante = useWatch({ control, name: 'professionalInfo.isPasante' });
  const isOrganization = useWatch({ control, name: 'professionalInfo.isOrganization' });

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  return (
    <div className="space-y-6">
      <Alert variant="default" className="bg-yellow-50 border-yellow-300 text-yellow-900 dark:bg-yellow-950 dark:border-yellow-800 dark:text-yellow-200 [&>svg]:text-yellow-600">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle className="font-bold">Acreditación Profesional Requerida</AlertTitle>
        <AlertDescription>
          Por la categoría que has seleccionado, es necesario que ingreses tu número de cédula profesional o acredites tu estado como pasante. Si registras una clínica u organización, marca la casilla correspondiente.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Información Profesional</CardTitle>
          <CardDescription>Completa los siguientes campos para verificar tu estatus profesional.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">

           <FormField
            control={control}
            name="professionalInfo.isOrganization"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 bg-secondary/30">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>
                    Este registro es para una organización o clínica (no para un profesional individual)
                  </FormLabel>
                   <FormDescription>
                    Marca esta opción si eres una entidad como una clínica, hospital, o despacho que agrupa a varios profesionales.
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />

          {!isOrganization && (
            <>
            <FormField
                control={control}
                name="professionalInfo.isPasante"
                render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                    <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                    />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                    <FormLabel>
                        Soy pasante
                    </FormLabel>
                    <FormDescription>
                        Marca esta opción si aún no cuentas con cédula profesional pero estás en proceso.
                    </FormDescription>
                    </div>
                </FormItem>
                )}
            />

            {isPasante ? (
                <div className="space-y-4 rounded-md border p-4">
                <FormField
                    control={control}
                    name="professionalInfo.institution"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Institución Educativa</FormLabel>
                        <FormControl>
                        <Input placeholder="Ej. Universidad Autónoma Benito Juárez de Oaxaca" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={control}
                    name="professionalInfo.pasantiaYear"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Año de Inicio de Pasantía</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Selecciona un año" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {years.map(year => (
                            <SelectItem key={year} value={String(year)}>
                                {year}
                            </SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                </div>
            ) : (
                <FormField
                    control={control}
                    name="professionalInfo.cedula"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Número de Cédula Profesional</FormLabel>
                        <FormControl>
                        <Input placeholder="Ej. 12345678" {...field} />
                        </FormControl>
                        <FormDescription>
                        Ingresa tu número de cédula profesional registrada ante la DGP de la SEP.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            )}
            </>
          )}

        </CardContent>
      </Card>
    </div>
  );
}
