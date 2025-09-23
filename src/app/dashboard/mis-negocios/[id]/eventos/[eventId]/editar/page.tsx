'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter,
} from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { eventSchema, type EventFormData } from '@/schemas/event.schema';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { useState, useEffect } from 'react';
import { doc, getDoc, Timestamp, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

async function updateEventAction(payload: { businessId: string; eventId: string; formData: EventFormData; }): Promise<{ success: boolean; error?: string }> {
    'use server';
    try {
        const { businessId, eventId, formData } = payload;
        
        const startDateTime = new Date(formData.startDate);
        const [startHours, startMinutes] = formData.startTime.split(':').map(Number);
        startDateTime.setHours(startHours, startMinutes, 0, 0);

        const endDateTime = new Date(formData.endDate);
        const [endHours, endMinutes] = formData.endTime.split(':').map(Number);
        endDateTime.setHours(endHours, endMinutes, 0, 0);

        const eventData = {
            eventName: formData.eventName,
            description: formData.description,
            modality: formData.modality,
            location: formData.modality === 'presencial' ? formData.location : null,
            eventUrl: formData.modality === 'virtual' ? formData.eventUrl : null,
            startDate: startDateTime,
            endDate: endDateTime,
            imageUrl: formData.imageUrl || null,
            cost: formData.isFree ? 0 : formData.cost,
            isFree: formData.isFree,
            contactPhone: formData.contactPhone || null,
            contactEmail: formData.contactEmail || null,
            contactWhatsApp: formData.contactWhatsApp || null,
            contactTelegram: formData.contactTelegram || null,
            requiresReservation: formData.requiresReservation,
            reservationInfo: formData.requiresReservation ? formData.reservationInfo : null,
            capacityType: formData.capacityType,
            updatedAt: serverTimestamp(),
        };

        const eventRef = doc(db, 'businesses', businessId, 'events', eventId);
        await updateDoc(eventRef, eventData);
        
        return { success: true };
        
    } catch (error: any) {
        console.error('Error updating event:', error);
        return { success: false, error: `No se pudieron guardar los cambios: ${error.message}` };
    }
}


const hourOptions = Array.from({ length: 24 }, (_, i) => {
    const hour = i.toString().padStart(2, '0');
    return `${hour}:00`;
});

export default function EditEventPage() {
  const { user, loading: authLoading } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const businessId = params.id as string;
  const eventId = params.eventId as string;

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  
  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    // Default values will be set from fetched data
  });
  
  const isFree = form.watch('isFree');
  const requiresReservation = form.watch('requiresReservation');
  const modality = form.watch('modality');

  useEffect(() => {
    if (isFree) {
      form.setValue('cost', 0);
    }
  }, [isFree, form]);

  useEffect(() => {
    if (!businessId || !eventId || !user) {
        if (!authLoading) setPageLoading(false);
        return;
    };

    const fetchEventData = async () => {
        setPageLoading(true);
        try {
            const businessDocRef = doc(db, 'businesses', businessId);
            const businessDocSnap = await getDoc(businessDocRef);

            if (!businessDocSnap.exists() || businessDocSnap.data().ownerId !== user.uid) {
                toast({ title: 'Acceso Denegado', description: 'No tienes permiso para editar este evento.', variant: 'destructive' });
                router.push('/dashboard/mis-negocios');
                return;
            }

            const eventDocRef = doc(db, 'businesses', businessId, 'events', eventId);
            const eventDocSnap = await getDoc(eventDocRef);

            if (eventDocSnap.exists()) {
                const data = eventDocSnap.data();

                const startDate = (data.startDate as Timestamp)?.toDate();
                const endDate = (data.endDate as Timestamp)?.toDate();

                form.reset({
                    ...data,
                    startDate: startDate,
                    startTime: format(startDate, 'HH:00'),
                    endDate: endDate,
                    endTime: format(endDate, 'HH:00'),
                    imageUrl: data.imageUrl || '',
                    eventUrl: data.eventUrl || '',
                    contactPhone: data.contactPhone || '',
                    contactEmail: data.contactEmail || '',
                    contactWhatsApp: data.contactWhatsApp || '',
                    contactTelegram: data.contactTelegram || '',
                    reservationInfo: data.reservationInfo || '',
                    location: data.location || '',
                } as EventFormData);

            } else {
                 toast({ title: 'Error', description: 'Evento no encontrado.', variant: 'destructive' });
                 router.push(`/dashboard/mis-negocios/${businessId}`);
            }
        } catch(error) {
            console.error("Error fetching event data:", error);
            toast({ title: 'Error', description: 'No se pudo cargar la información del evento.', variant: 'destructive' });
        } finally {
            setPageLoading(false);
        }
    }
    fetchEventData();
  }, [businessId, eventId, user, authLoading, router, toast, form]);

  async function onSubmit(data: EventFormData) {
    setLoading(true);
    try {
        const result = await updateEventAction({
            businessId,
            eventId,
            formData: data
        });

        if (result.success) {
             toast({
                title: '¡Evento Actualizado!',
                description: 'Tu evento ha sido guardado exitosamente.',
            });
            router.push(`/dashboard/mis-negocios/${businessId}`);
        } else {
            throw new Error(result.error || 'Ocurrió un error desconocido.');
        }

    } catch (error: any) {
      console.error('Error updating event:', error);
      toast({
        title: 'Error al Actualizar',
        description: error.message || 'Hubo un problema al guardar los cambios.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  if (pageLoading || authLoading) {
      return (
        <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-4">Cargando información del evento...</span>
        </div>
      )
  }
  
  return (
    <Card className="w-full max-w-3xl mx-auto">
        <CardHeader>
            <CardTitle>Editar Evento</CardTitle>
            <CardDescription>
                Actualiza los detalles de tu evento.
            </CardDescription>
        </CardHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-6">
                    <FormField
                        control={form.control}
                        name="eventName"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Nombre del Evento</FormLabel>
                            <FormControl>
                                <Input placeholder="Ej. Noche de Jazz y Mezcal" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Descripción del Evento</FormLabel>
                            <FormControl>
                                <Textarea
                                placeholder="Describe de qué trata tu evento, qué lo hace especial, etc."
                                className="min-h-[100px]"
                                {...field}
                                />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                      control={form.control}
                      name="modality"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel>Modalidad del Evento</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="flex gap-4"
                            >
                              <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                  <RadioGroupItem value="presencial" />
                                </FormControl>
                                <FormLabel className="font-normal">Presencial</FormLabel>
                              </FormItem>
                              <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                  <RadioGroupItem value="virtual" />
                                </FormControl>
                                <FormLabel className="font-normal">Virtual</FormLabel>
                              </FormItem>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {modality === 'presencial' ? (
                       <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Ubicación del Evento</FormLabel>
                            <FormControl>
                                <Textarea
                                placeholder="La dirección de tu negocio, o una ubicación específica para el evento."
                                {...field}
                                value={field.value || ''}
                                />
                            </FormControl>
                            <FormDescription>Por defecto, se usa la dirección de tu negocio.</FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                      />
                    ) : (
                       <FormField
                        control={form.control}
                        name="eventUrl"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Enlace del Evento Virtual</FormLabel>
                            <FormControl>
                                <Input type="url" placeholder="https://zoom.us/j/1234567890" {...field} value={field.value || ''} />
                            </FormControl>
                            <FormDescription>Pega aquí el enlace para acceder al evento (Zoom, Meet, YouTube, etc.).</FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                      />
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                        <div className="grid grid-cols-2 gap-2">
                             <FormField
                                control={form.control}
                                name="startDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col justify-end">
                                    <FormLabel>Fecha de Inicio</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                            variant={'outline'}
                                            className={cn(
                                                'pl-3 text-left font-normal',
                                                !field.value && 'text-muted-foreground'
                                            )}
                                            >
                                            {field.value ? (
                                                format(field.value, 'PPP', { locale: es })
                                            ) : (
                                                <span>Elige una fecha</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={field.onChange}
                                            disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                                            initialFocus
                                        />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="startTime"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col justify-end">
                                    <FormLabel>Hora de Inicio</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                          <SelectTrigger>
                                            <SelectValue placeholder="Hora" />
                                          </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                          {hourOptions.map(hour => (
                                            <SelectItem key={`start-${hour}`} value={hour}>{hour}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                             <FormField
                                control={form.control}
                                name="endDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col justify-end">
                                    <FormLabel>Fecha de Fin</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                            variant={'outline'}
                                            className={cn(
                                                'pl-3 text-left font-normal',
                                                !field.value && 'text-muted-foreground'
                                            )}
                                            >
                                            {field.value ? (
                                                format(field.value, 'PPP', { locale: es })
                                            ) : (
                                                <span>Elige una fecha</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={field.onChange}
                                            disabled={(date) => date < (form.getValues('startDate') || new Date())}
                                            initialFocus
                                        />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="endTime"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col justify-end">
                                    <FormLabel>Hora de Fin</FormLabel>
                                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                          <SelectTrigger>
                                            <SelectValue placeholder="Hora" />
                                          </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                          {hourOptions.map(hour => (
                                            <SelectItem key={`end-${hour}`} value={hour}>{hour}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>
                     <FormField
                        control={form.control}
                        name="imageUrl"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Imagen del Evento (Opcional)</FormLabel>
                            <FormControl>
                                <Input type="url" placeholder="https://ejemplo.com/imagen.jpg" {...field} value={field.value || ''} />
                            </FormControl>
                            <FormDescription>Pega la URL de una imagen para tu evento.</FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex items-end gap-4">
                            <FormField
                                control={form.control}
                                name="cost"
                                render={({ field }) => (
                                    <FormItem className="flex-grow">
                                    <FormLabel>Costo de Entrada (MXN)</FormLabel>
                                    <FormControl>
                                        <Input type="number" placeholder="0.00" {...field} disabled={isFree} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="isFree"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center space-x-2 pb-2">
                                        <FormControl>
                                            <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            id="isFree"
                                            />
                                        </FormControl>
                                        <FormLabel htmlFor="isFree" className="leading-none whitespace-nowrap">
                                            Es Gratuito
                                        </FormLabel>
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="capacityType"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tipo de Cupo</FormLabel>
                                    <FormControl>
                                        <RadioGroup
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                        className="flex gap-4 pt-2"
                                        >
                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                            <FormControl>
                                            <RadioGroupItem value="limitado" />
                                            </FormControl>
                                            <FormLabel className="font-normal">Cupo Limitado</FormLabel>
                                        </FormItem>
                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                            <FormControl>
                                            <RadioGroupItem value="ilimitado" />
                                            </FormControl>
                                            <FormLabel className="font-normal">Cupo Ilimitado</FormLabel>
                                        </FormItem>
                                        </RadioGroup>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    
                    <div>
                         <h3 className="text-md font-medium mb-4">Información de Contacto del Evento</h3>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <FormField
                                control={form.control}
                                name="contactPhone"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Teléfono de Contacto</FormLabel>
                                    <FormControl>
                                        <Input type="tel" placeholder="Ej. 951 123 4567" {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="contactEmail"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Email de Contacto</FormLabel>
                                    <FormControl>
                                        <Input type="email" placeholder="Ej. contacto@evento.com" {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="contactWhatsApp"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>WhatsApp de Contacto</FormLabel>
                                    <FormControl>
                                        <Input type="tel" placeholder="Ej. 9511234567" {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="contactTelegram"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Telegram de Contacto</FormLabel>
                                    <FormControl>
                                        <Input type="text" placeholder="Ej. @tu_usuario" {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                         </div>
                    </div>

                     <div>
                        <FormField
                            control={form.control}
                            name="requiresReservation"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                                <FormControl>
                                    <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>
                                        Requiere Reserva Previa
                                    </FormLabel>
                                    <FormDescription>
                                        Marca esta casilla si los asistentes necesitan reservar su lugar.
                                    </FormDescription>
                                </div>
                                </FormItem>
                            )}
                        />
                        {requiresReservation && (
                             <FormField
                                control={form.control}
                                name="reservationInfo"
                                render={({ field }) => (
                                    <FormItem className="mt-4">
                                    <FormLabel>Información de Reserva</FormLabel>
                                    <FormControl>
                                        <Textarea
                                        placeholder="Ej. Reserva en nuestro sitio web: [enlace], o llama al 951..."
                                        {...field}
                                        value={field.value || ''}
                                        />
                                    </FormControl>
                                     <FormDescription>
                                        Proporciona instrucciones claras, un enlace o un número de teléfono para reservar.
                                    </FormDescription>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-4">
                    <Button type="button" variant="outline" asChild>
                        <Link href={`/dashboard/mis-negocios/${businessId}`}>Cancelar</Link>
                    </Button>
                    <Button type="submit" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {loading ? 'Guardando...' : 'Guardar Cambios'}
                    </Button>
                </CardFooter>
            </form>
        </Form>
    </Card>
  );
}
