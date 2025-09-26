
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { PLANES, type PlanId } from '@/config/plans';
import { cn } from '@/lib/utils';
import { CheckCircle } from 'lucide-react';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function Step1({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control } = useFormContext<BusinessFormData>();
  const selectedPlanId = useWatch({ control, name: 'planId' });

  const planIds = Object.keys(PLANES) as PlanId[];

  return (
    <div className="space-y-6">
      <FormField
        control={control}
        name="planId"
        render={({ field }) => (
          <FormItem className="space-y-4">
            <FormLabel className="text-base font-semibold">
              Elige el plan que mejor se adapte a tu negocio
            </FormLabel>
            <RadioGroup
              onValueChange={field.onChange}
              defaultValue={field.value}
              className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              {planIds.map((planId) => {
                const plan = PLANES[planId];
                const isSelected = selectedPlanId === planId;
                return (
                  <FormItem key={planId} className="flex-1">
                    <FormControl>
                      <RadioGroupItem value={planId} className="sr-only" />
                    </FormControl>
                    <FormLabel
                      className={cn(
                        'block h-full cursor-pointer rounded-lg border-2 p-4 transition-all hover:border-primary',
                        isSelected
                          ? 'border-primary ring-2 ring-primary'
                          : 'border-border'
                      )}
                    >
                      <Card className="border-0 shadow-none">
                        <CardHeader className="p-0">
                          <CardTitle className="flex items-center justify-between text-xl">
                            <span>{plan.nombre}</span>
                            {isSelected && <CheckCircle className="text-primary" />}
                          </CardTitle>
                          <CardDescription>{plan.copy}</CardDescription>
                        </CardHeader>
                        <CardContent className="p-0 pt-4">
                           <div className="text-center my-4">
                                {plan.precioMensual > 0 ? (
                                    <div>
                                        <span className="text-3xl font-bold">${plan.precioMensual.toFixed(2)}</span>
                                        <span className="text-muted-foreground">/mes</span>
                                    </div>
                                ) : (
                                    <span className="text-3xl font-bold">{plan.id === 'gratis' ? 'Gratis' : 'Intercambio'}</span>
                                )}
                           </div>
                          <ul className="space-y-2 text-sm text-muted-foreground">
                            <li>{plan.limites.maxGallery} fotos en galería</li>
                            <li>{plan.limites.maxSubcategorias} subcategorías</li>
                            <li>{plan.limites.maxTags} etiquetas</li>
                            <li>{plan.limites.maxServicios} servicios/productos</li>
                            {plan.limites.destacado && (
                              <li>Distintivo de destacado</li>
                            )}
                             {plan.limites.calendario && (
                              <li>Calendario de reservas</li>
                            )}
                          </ul>
                        </CardContent>
                      </Card>
                    </FormLabel>
                  </FormItem>
                );
              })}
            </RadioGroup>
            <FormMessage />
          </FormItem>
        )}
      />

    {selectedPlanId === 'trueque' && (
        <Card className="bg-secondary/50">
          <CardHeader>
            <CardTitle>Detalles del Intercambio</CardTitle>
            <CardDescription>
              Describe qué producto o servicio ofreces a cambio de la visibilidad. Esto será revisado por un administrador.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <FormField
                control={control}
                name="truequeType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Intercambio</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona el tipo de intercambio" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                           <SelectItem value="producto">Producto</SelectItem>
                           <SelectItem value="servicio">Servicio</SelectItem>
                        </SelectContent>
                      </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <FormField
              control={control}
              name="truequeDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción del Intercambio</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Ej: 'Ofrezco 2 desayunos completos al mes para el equipo' o '10% de descuento permanente en todos mis productos para agentes RED'."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
      )}

      {selectedPlanId === 'codapo' && (
        <Card className="bg-blue-100/50 border-blue-500">
          <CardHeader>
            <CardTitle>Plan de Alianza CODAPO</CardTitle>
            <CardDescription>
              Para acceder a este plan, tu negocio debe estar afiliado a la fundación CODAPO y comprometerse a ofrecer un descuento a otros miembros. Tu afiliación será verificada.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <p className="text-sm text-blue-800">
                Al continuar, confirmas que cumples con los requisitos. Un administrador se pondrá en contacto para validar tu afiliación.
             </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
