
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
import { Checkbox } from '@/components/ui/checkbox';
import { PLANES } from '@/config/plans';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';

const paymentMethodsOptions = [
  { id: 'efectivo', label: 'Efectivo' },
  { id: 'tarjeta_credito_debito', label: 'Tarjeta de Crédito/Débito' },
  { id: 'transferencia', label: 'Transferencia Bancaria' },
  { id: 'paypal', label: 'PayPal' },
];

const serviceOptions = [
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'estacionamiento', label: 'Estacionamiento' },
  { id: 'domicilio', label: 'Servicio a Domicilio' },
  { id: 'pet-friendly', label: 'Pet-Friendly' },
  { id: 'accesible', label: 'Accesible para silla de ruedas' },
  { id: 'reservaciones', label: 'Acepta reservaciones' },
  { id: 'para-llevar', label: 'Servicio para llevar' },
  { id: 'terraza', label: 'Terraza / Área al aire libre' },
  { id: 'aire-acondicionado', label: 'Aire acondicionado' },
  { id: 'opciones-veganas', label: 'Opciones veganas' },
  { id: 'opciones-sin-gluten', label: 'Opciones sin gluten' },
  { id: 'musica-en-vivo', label: 'Música en vivo' },
  { id: 'area-infantil', label: 'Área infantil' },
  { id: 'facturacion', label: 'Facturación disponible' },
  { id: 'banos-publicos', label: 'Baños públicos' },
];

function CheckboxGroup({
  name,
  label,
  description,
  options,
  maxItems,
  planLabel,
}: {
  name: "services" | "paymentMethods";
  label: string;
  description: string;
  options: { id: string; label: string }[];
  maxItems?: number;
  planLabel?: string;
}) {
  const { control, getValues, setValue } = useFormContext<BusinessFormData>();
  const selectedItems = useWatch({ control, name }) as string[] || [];
  const isDisabled = maxItems !== undefined && selectedItems.length >= maxItems;

  return (
    <FormField
      control={control}
      name={name}
      render={() => (
        <FormItem>
          <div className="mb-4">
            <FormLabel className="text-base font-semibold">{label}</FormLabel>
            <FormDescription>
              {description}
              {maxItems !== undefined && (
                <>
                  <br />
                  <span className={isDisabled ? 'text-destructive' : ''}>
                    Seleccionados {selectedItems.length} de {maxItems} (Plan{' '}
                    {planLabel}).
                  </span>
                </>
              )}
            </FormDescription>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {options.map((option) => (
              <FormField
                key={option.id}
                control={control}
                name={name}
                render={({ field }) => {
                  return (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value?.includes(option.id)}
                          disabled={!field.value?.includes(option.id) && isDisabled}
                          onCheckedChange={(checked) => {
                            const currentValue = getValues(name) as string[] || [];
                            return checked
                              ? setValue(name, [...currentValue, option.id])
                              : setValue(
                                  name,
                                  currentValue.filter(
                                    (value) => value !== option.id
                                  )
                                );
                          }}
                        />
                      </FormControl>
                      <FormLabel className="font-normal">
                        {option.label}
                      </FormLabel>
                    </FormItem>
                  );
                }}
              />
            ))}
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export default function Step7({ goToStep }: { goToStep?: (step: number) => void }) {
    const { control } = useFormContext<BusinessFormData>();
    const planId = useWatch({ control, name: 'planId' });
    const plan = PLANES[planId];
    
  return (
    <div className="space-y-8">
      <CheckboxGroup
        name="paymentMethods"
        label="Métodos de Pago Aceptados"
        description="Selecciona todas las formas de pago que ofreces en tu negocio."
        options={paymentMethodsOptions}
      />
      <CheckboxGroup
        name="services"
        label="Servicios y Comodidades"
        description="Indica los servicios adicionales que ofreces para atraer más clientes."
        options={serviceOptions}
        maxItems={plan.limites.maxServicios}
        planLabel={plan.nombre}
      />
    </div>
  );
}
