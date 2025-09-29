
'use client';

import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';

// We create a sub-component for each row to isolate the useWatch hook
function DayRow({ control, index }: { control: any; index: number }) {
  const isOpen = useWatch({
    control,
    name: `schedule.${index}.isOpen`,
  });
  const dayName = useWatch({
    control,
    name: `schedule.${index}.day`,
  });

  return (
    <div className="grid grid-cols-3 items-center gap-4 rounded-md border p-4 md:grid-cols-4">
      <FormLabel className="col-span-3 font-semibold md:col-span-1">
        {dayName}
      </FormLabel>

      <FormField
        control={control}
        name={`schedule.${index}.isOpen`}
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
        name={`schedule.${index}.open`}
        render={({ field: openField }) => (
          <FormItem>
            <FormControl>
              <Input type="time" {...openField} disabled={!isOpen} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name={`schedule.${index}.close`}
        render={({ field: closeField }) => (
          <FormItem>
            <FormControl>
              <Input type="time" {...closeField} disabled={!isOpen} />
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  );
}


export default function Step5({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control } = useFormContext<BusinessFormData>();
  const { fields } = useFieldArray({
    control,
    name: 'schedule',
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
          <DayRow key={field.id} control={control} index={index} />
        ))}
      </div>
    </div>
  );
}
