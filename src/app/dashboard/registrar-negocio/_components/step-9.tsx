
'use client';

import Link from 'next/link';
import { useFormContext, useWatch } from 'react-hook-form';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import { PLANES } from '@/config/plans';
import { Terminal } from 'lucide-react';

export default function Step9({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control } = useFormContext<BusinessFormData>();
  const planId = useWatch({ control, name: 'planId' });
  const selectedPlan = PLANES[planId];
  const isPaidPlan = selectedPlan.precioMensual > 0;

  return (
    <div className="space-y-8 pt-4">
      <h2 className="text-2xl font-bold text-center">¡Último paso!</h2>
      <div className='max-w-lg mx-auto space-y-6'>
        <p className="text-muted-foreground text-center">
            Revisa toda la información en el paso anterior. Si todo es correcto, acepta los términos y finaliza tu registro.
        </p>

        {isPaidPlan && (
            <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>Confirmación de Plan de Pago</AlertTitle>
                <AlertDescription>
                    Has seleccionado el plan <strong>{selectedPlan.nombre}</strong>. Una vez que finalices el registro, te proporcionaremos las instrucciones para realizar el pago y activar completamente tu publicación.
                </AlertDescription>
            </Alert>
        )}

        <FormField
            control={control}
            name="termsAccepted"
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
                    Acepto los términos y condiciones del servicio.
                </FormLabel>
                <FormDescription>
                    Puedes revisar nuestros{' '}
                    <Link href="/terminos-de-servicio" target="_blank" className="text-primary hover:underline">
                    Términos de Servicio
                    </Link>
                    {' '}y{' '}
                    <Link href="/politica-de-privacidad" target="_blank" className="text-primary hover:underline">
                    Política de Privacidad
                    </Link>
                    .
                </FormDescription>
                <FormMessage />
                </div>
            </FormItem>
            )}
        />
      </div>
    </div>
  );
}
