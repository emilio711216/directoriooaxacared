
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';

export default function Step2({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control, setValue } = useFormContext<BusinessFormData>();
  const descriptionValue = useWatch({ control, name: 'description' });
  const descriptionLength = descriptionValue?.length || 0;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    field: 'businessName' | 'description'
  ) => {
    const lowercasedValue = e.target.value.toLowerCase();
    setValue(field, lowercasedValue, { shouldValidate: true, shouldDirty: true });
  };


  return (
    <div className="space-y-6">
      <FormField
        control={control}
        name="businessName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nombre del Negocio</FormLabel>
            <FormControl>
              <Input placeholder="Ej. Restaurante 'El Sabor de Oaxaca'" {...field} onChange={(e) => handleInputChange(e, 'businessName')} />
            </FormControl>
            <FormDescription>
              El nombre con el que tus clientes te conocen.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Descripción Corta</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Describe en pocas palabras qué hace a tu negocio especial. Habla de tus productos, tu ambiente o tu historia."
                className="min-h-[120px]"
                {...field}
                 onChange={(e) => handleInputChange(e, 'description')}
              />
            </FormControl>
            <div className="flex justify-between text-xs text-muted-foreground">
                <p>Una descripción atractiva captura más clientes.</p>
                <p className={descriptionLength > 280 ? 'text-destructive' : ''}>
                    {descriptionLength} / 280
                </p>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
