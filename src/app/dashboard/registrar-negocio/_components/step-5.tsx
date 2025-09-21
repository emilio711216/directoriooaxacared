
'use client';

import { useFieldArray, useFormContext } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';

export default function Step5() {
  const { control } = useFormContext<BusinessFormData>();
  const { fields } = useFieldArray({
    control,
    name: 'hours',
  });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Horario de Atención</h3>
        <p className="text-sm text-muted-foreground">
          Define los días y horas en que tu negocio está abierto al público.
        </p>
      </div>
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="grid grid-cols-3 items-center gap-4 rounded-md border p-4 md:grid-cols-4"
          >
            <FormLabel className="col-span-3 font-semibold md:col-span-1">
              {field.day}
            </FormLabel>
            
            <FormField
              control={control}
              name={`hours.${index}.isOpen`}
              render={({ field: switchField }) => (
                <FormItem className="flex items-center justify-end gap-x-4">
                  <FormLabel>{switchField.value ? 'Abierto' : 'Cerrado'}</FormLabel>
                  <FormControl>
                    <Switch
                      checked={switchField.value}
                      onCheckedChange={switchField.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={control}
              name={`hours.${index}.open`}
              render={({ field: openField }) => (
                <FormItem>
                   <FormControl>
                    <Input
                      type="time"
                      {...openField}
                      disabled={!control.getValues(`hours.${index}.isOpen`)}
                    />
                   </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name={`hours.${index}.close`}
              render={({ field: closeField }) => (
                <FormItem>
                   <FormControl>
                    <Input
                      type="time"
                      {...closeField}
                      disabled={!control.getValues(`hours.${index}.isOpen`)}
                    />
                   </FormControl>
                </FormItem>
              )}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
