
'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray, FormProvider, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Loader2, AlertTriangle, CalendarDays, PlusCircle, Trash2, Info, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { useRouter, useParams } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { PLANES, PlanId } from '@/config/plans';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import { calendarSettingsSchema } from '@/schemas/businessRegistration.schema';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

type CalendarSettingsFormData = z.infer<typeof calendarSettingsSchema>;

const defaultHours = [
    { day: 'Lunes', isOpen: true, open: '09:00', close: '18:00' },
    { day: 'Martes', isOpen: true, open: '09:00', close: '18:00' },
    { day: 'Miércoles', isOpen: true, open: '09:00', close: '18:00' },
    { day: 'Jueves', isOpen: true, open: '09:00', close: '18:00' },
    { day: 'Viernes', isOpen: true, open: '09:00', close: '18:00' },
    { day: 'Sábado', isOpen: false, open: '', close: '' },
    { day: 'Domingo', isOpen: false, open: '', close: '' },
];

function DayRow({ control, index }: { control: any; index: number }) {
  const isOpen = useWatch({
    control,
    name: `workingHours.${index}.isOpen`,
  });

  const dayName = useWatch({
    control,
    name: `workingHours.${index}.day`,
  });

  return (
    <div className="grid grid-cols-3 items-center gap-4 rounded-md border p-4 md:grid-cols-4">
      <FormLabel className="col-span-3 font-semibold md:col-span-1">
        {dayName}
      </FormLabel>

      <FormField
        control={control}
        name={`workingHours.${index}.isOpen`}
        render={({ field }) => (
          <FormItem className="flex items-center justify-end gap-x-4">
            <FormLabel>{field.value ? 'Abierto' : 'Cerrado'}</FormLabel>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name={`workingHours.${index}.open`}
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <Input type="time" {...field} disabled={!isOpen} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name={`workingHours.${index}.close`}
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <Input type="time" {...field} disabled={!isOpen} />
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  );
}

function AppointmentTypesManager({ control }: { control: any }) {
    const { fields, append, remove } = useFieldArray({
        control,
        name: "appointmentTypes",
    });

    return (
        <div className="space-y-4">
            <FormLabel>Tipos de Cita</FormLabel>
            <FormDescription>
                Define los diferentes servicios o tipos de cita que ofreces.
            </FormDescription>
            {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2">
                    <FormField
                        control={control}
                        name={`appointmentTypes.${index}.value`}
                        render={({ field }) => (
                            <FormItem className="flex-grow">
                                <FormControl>
                                    <Input {...field} placeholder={`Ej. Consulta General`} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(index)}
                    >
                        <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                </div>
            ))}
            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ value: "" })}
            >
                <PlusCircle className="mr-2 h-4 w-4" />
                Añadir Tipo de Cita
            </Button>
        </div>
    );
}

function ReservationTypesManager({ control }: { control: any }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'reservationTypes',
  });

  return (
    <div className="space-y-4">
      <FormLabel>Tipos de Reserva</FormLabel>
      <FormDescription>
        Define los diferentes tipos de reserva que ofreces (ej. Mesa para 2, Salón de Fiestas) y su duración.
      </FormDescription>
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid grid-cols-1 md:grid-cols-3 items-center gap-2 border p-3 rounded-md"
        >
          <FormField
            control={control}
            name={`reservationTypes.${index}.name`}
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-xs">Nombre del tipo de reserva</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Ej. Mesa para 2 personas" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={control}
            name={`reservationTypes.${index}.duration`}
            render={({ field }) => (
              <FormItem>
                 <FormLabel className="text-xs">Duración (minutos)</FormLabel>
                <FormControl>
                  <Input type="number" {...field} placeholder="Ej. 120" step="30" onChange={e => field.onChange(parseInt(e.target.value))} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="md:col-span-3 flex justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => remove(index)}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar
            </Button>
          </div>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => append({ name: '', duration: 120 })}
      >
        <PlusCircle className="mr-2 h-4 w-4" />
        Añadir Tipo de Reserva
      </Button>
    </div>
  );
}


function CalendarSettingsForm({ initialData }: { initialData: CalendarSettingsFormData }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const params = useParams();
  const businessId = params.id as string;
  const router = useRouter();

  const methods = useForm<CalendarSettingsFormData>({
    resolver: zodResolver(calendarSettingsSchema),
    defaultValues: initialData,
  });

  const { control, handleSubmit, watch } = methods;
  
  const { fields } = useFieldArray({
    control,
    name: 'workingHours',
  });

  const calendarType = watch('type');

  const onSubmit = async (data: CalendarSettingsFormData) => {
    setIsSubmitting(true);
    try {
      const businessRef = doc(db, 'businesses', businessId);
      await updateDoc(businessRef, {
        calendarSettings: data,
      });
      toast({
        title: '¡Configuración Guardada!',
        description: 'Tu calendario ha sido actualizado.',
      });
      router.push(`/dashboard/mis-negocios/${businessId}`);
    } catch (error) {
      console.error('Error updating calendar settings:', error);
      toast({
        title: 'Error',
        description: 'No se pudo guardar la configuración.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
     <FormProvider {...methods}>
      <Form {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Configuración del Calendario</CardTitle>
              <CardDescription>
                Activa y ajusta tu disponibilidad para que los clientes puedan
                agendar citas o reservaciones.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Calendario</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecciona un tipo de calendario" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="disabled">Desactivado</SelectItem>
                            <SelectItem value="appointments">Citas (para servicios, consultas...)</SelectItem>
                            <SelectItem value="reservations">Reservas (para mesas, espacios...)</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormDescription>Elige el tipo de agendamiento que ofreces.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {calendarType === 'appointments' && (
                <div className="space-y-6 pt-4 border-t">
                  <FormField
                    control={control}
                    name="slotDuration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duración de cada cita (en minutos)</FormLabel>
                        <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={String(field.value)}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecciona la duración" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="15">15 minutos</SelectItem>
                                <SelectItem value="30">30 minutos</SelectItem>
                                <SelectItem value="45">45 minutos</SelectItem>
                                <SelectItem value="60">1 hora</SelectItem>
                                <SelectItem value="90">1 hora y 30 minutos</SelectItem>
                                <SelectItem value="120">2 horas</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormDescription>Define cuánto tiempo dura cada espacio para citas en tu calendario.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <AppointmentTypesManager control={control} />

                  <FormField
                    control={control}
                    name="paymentPolicy"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Política de Cita y Pago (Opcional)</FormLabel>
                         <FormControl>
                          <Textarea
                            placeholder="Ej. Se requiere un anticipo del 50% para confirmar la cita. El costo de la consulta es de $500 MXN..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Esta información se mostrará al cliente antes de que confirme su cita.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                </div>
              )}
               {calendarType === 'reservations' && (
                <div className="space-y-6 pt-4 border-t">
                    <FormField
                        control={control}
                        name="reservationDuration"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Duración por Defecto para Reservas (minutos)</FormLabel>
                            <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={String(field.value)}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecciona la duración de una reserva" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="60">1 hora</SelectItem>
                                    <SelectItem value="90">1 hora y 30 minutos</SelectItem>
                                    <SelectItem value="120">2 horas</SelectItem>
                                    <SelectItem value="150">2 horas y 30 minutos</SelectItem>
                                    <SelectItem value="180">3 horas</SelectItem>
                                    <SelectItem value="240">4 horas</SelectItem>
                                    <SelectItem value="300">5 horas</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormDescription>Esta será la duración si un tipo de reserva no tiene una específica.</FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <ReservationTypesManager control={control} />
                    <FormField
                        control={control}
                        name="reservationPolicy"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Política de Reservas (Opcional)</FormLabel>
                            <FormControl>
                            <Textarea
                                placeholder="Ej. Hay 15 minutos de tolerancia. Después de ese tiempo, la mesa se libera. En grupos mayores a 6 personas se requiere un anticipo."
                                className="min-h-[100px]"
                                {...field}
                            />
                            </FormControl>
                            <FormDescription>
                            Esta información se mostrará al cliente antes de que confirme su reserva.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </div>
               )}
            </CardContent>
          </Card>

          {calendarType !== 'disabled' && (
            <Card>
                <CardHeader>
                <CardTitle>Horario Laboral para {calendarType === 'appointments' ? 'Citas' : 'Reservas'}</CardTitle>
                <CardDescription>
                    Define los días y horas en los que estás disponible para
                    recibir {calendarType === 'appointments' ? 'citas' : 'reservas'}.
                </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                {fields.map((field, index) => (
                    <DayRow key={field.id} control={control} index={index} />
                ))}
                </CardContent>
            </Card>
          )}
          
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar Configuración
            </Button>
          </div>

        </form>
      </Form>
     </FormProvider>
  );
}

function CalendarPage() {
  const { user, loading: authLoading } = useAuth();
  const params = useParams();
  const businessId = params.id as string;
  const router = useRouter();
  const { toast } = useToast();

  const [initialData, setInitialData] = useState<CalendarSettingsFormData | null>(null);
  const [pageState, setPageState] = useState<'loading' | 'allowed' | 'denied_plan' | 'denied_status'>('loading');

  useEffect(() => {
    if (authLoading || !user || !businessId) return;

    async function verifyPlanAndGetData() {
      try {
        const businessRef = doc(db, 'businesses', businessId);
        const businessSnap = await getDoc(businessRef);
        if (!businessSnap.exists() || businessSnap.data().ownerId !== user.uid) {
          toast({ title: 'No autorizado', variant: 'destructive' });
          router.push('/dashboard');
          return;
        }

        const businessData = businessSnap.data();

        if (businessData.status !== 'active') {
            setPageState('denied_status');
            return;
        }

        const planId = (businessData.planId as PlanId) || 'gratis';
        const plan = PLANES[planId];

        if (!plan.features.calendario) {
          setPageState('denied_plan');
        } else {
          const settings = businessData.calendarSettings || {};
          setInitialData({
            type: settings.type || 'disabled',
            slotDuration: settings.slotDuration || 30,
            workingHours: settings.workingHours || defaultHours,
            appointmentTypes: settings.appointmentTypes || [],
            paymentPolicy: settings.paymentPolicy || '',
            reservationDuration: settings.reservationDuration || 120,
            reservationTypes: settings.reservationTypes || [],
            reservationPolicy: settings.reservationPolicy || '',
          });
          setPageState('allowed');
        }
      } catch (error) {
        console.error('Error verifying plan:', error);
        toast({ title: 'Error de verificación', variant: 'destructive' });
        router.push(`/dashboard/mis-negocios/${businessId}`);
      } 
    }

    verifyPlanAndGetData();
  }, [user, authLoading, businessId, router, toast]);

  if (pageState === 'loading' || authLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (pageState !== 'allowed') {
      let title = "Acceso Denegado";
      let description = "No tienes permitido realizar esta acción.";
      let icon = <AlertTriangle className="text-destructive" />;

       switch (pageState) {
            case 'denied_status':
                title = "Negocio no Activo";
                description = "Tu negocio debe ser revisado y aprobado por un administrador antes de poder configurar el calendario. Por favor, espera a que tu negocio sea activado.";
                icon = <ShieldAlert className="text-amber-500" />;
                break;
            case 'denied_plan':
                title = "Función no Disponible en tu Plan";
                description = `La función de calendario no está incluida en tu plan actual. Considera mejorar tu plan para activarla.`;
                break;
        }

    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {icon}
            <span>{title}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant={pageState === 'denied_plan' ? 'destructive' : 'default'}>
                <AlertTitle>No puedes configurar el calendario en este momento</AlertTitle>
                <AlertDescription>{description}</AlertDescription>
            </Alert>
          <div className="mt-6 flex justify-center gap-4">
            <Button variant="outline" asChild>
              <Link href={`/dashboard/mis-negocios/${businessId}`}>
                Volver al Panel
              </Link>
            </Button>
            {pageState === 'denied_plan' && (
                <Button asChild>
                <Link href={`/planes?businessId=${businessId}`}>Ver Planes</Link>
                </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return initialData ? <CalendarSettingsForm initialData={initialData} /> : null;
}

export default CalendarPage;
