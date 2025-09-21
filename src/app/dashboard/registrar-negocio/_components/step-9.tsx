
'use client';

import Link from 'next/link';
import { useFormContext } from 'react-hook-form';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';

export default function Step9({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control } = useFormContext<BusinessFormData>();

  return (
    <div className="space-y-8 pt-4">
      <h2 className="text-2xl font-bold text-center">¡Último paso!</h2>
      <p className="text-muted-foreground text-center">
        Revisa toda la información en el paso anterior. Si todo es correcto, acepta los términos y finaliza tu registro.
      </p>

      <FormField
        control={control}
        name="termsAccepted"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 max-w-lg mx-auto">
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
  );
}
