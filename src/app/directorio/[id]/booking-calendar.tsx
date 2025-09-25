
'use client';

import { useState, useEffect, useMemo } from 'react';
import { add, format, isBefore, startOfDay, parse } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { Loader2, Info } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface CalendarSettings {
  type: 'appointments' | 'reservations' | 'disabled';
  slotDuration?: number;
  appointmentTypes?: { value: string }[];
  paymentPolicy?: string;
  reservationDuration?: number;
  reservationTypes?: { name: string; duration: number }[];
  reservationPolicy?: string;
  workingHours: {
    day: string;
    isOpen: boolean;
    open: string;
    close: string;
  }[];
}


interface BookingCalendarProps {
  calendarSettings: CalendarSettings;
  businessId: string;
  businessOwnerId: string;
}

const dayNameToIndex: { [key: string]: number } = {
  Domingo: 0, Lunes: 1, Martes: 2, Miércoles: 3, Jueves: 4, Viernes: 5, Sábado: 6,
};

const bookingFormSchema = z.object({
  clientName: z.string().min(2, { message: 'Tu nombre es requerido.' }),
  clientEmail: z.string().email({ message: 'Por favor, introduce un email válido.' }),
  clientPhone: z.string().min(10, { message: 'Por favor, introduce un número de teléfono de 10 dígitos.' }),
  appointmentType: z.string().min(1, 'Debes seleccionar un tipo.'),
  referralSource: z.string().optional(),
  notes: z.string().max(500, { message: 'Las notas no pueden exceder los 500 caracteres.' }).optional(),
});

type BookingFormData = z.infer<typeof bookingFormSchema>;

function useAvailableSlots(
  day: Date | undefined,
  workingHours: CalendarSettings['workingHours'],
  durationInMinutes: number | undefined,
  businessId: string
) {
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!day || !durationInMinutes) {
      setAvailableSlots([]);
      return;
    }

    const generateAndFilterSlots = async () => {
      setLoading(true);

      const dayOfWeek = day.getDay();
      const daySettings = workingHours.find(wh => dayNameToIndex[wh.day] === dayOfWeek);

      if (!daySettings || !daySettings.isOpen || !daySettings.open || !daySettings.close) {
        setAvailableSlots([]);
        setLoading(false);
        return;
      }
      
      const startOfDayForQuery = startOfDay(day);
      const endOfDayForQuery = add(startOfDayForQuery, { days: 1 });

      const bookingsQuery = query(
        collection(db, 'businesses', businessId, 'bookings'),
        where('bookingDate', '>=', Timestamp.fromDate(startOfDayForQuery)),
        where('bookingDate', '<', Timestamp.fromDate(endOfDayForQuery)),
        where('status', 'in', ['pending', 'confirmed'])
      );

      const querySnapshot = await getDocs(bookingsQuery);
      const existingBookings = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          start: (data.bookingDate as Timestamp).toDate(),
          end: add((data.bookingDate as Timestamp).toDate(), { minutes: data.durationInMinutes || 60 }),
        };
      });

      const potentialSlots: string[] = [];
      const start = parse(daySettings.open, 'HH:mm', day);
      const end = parse(daySettings.close, 'HH:mm', day);
      
      let currentSlot = start;
      while (currentSlot < end) {
        potentialSlots.push(format(currentSlot, 'HH:mm'));
        currentSlot = add(currentSlot, { minutes: 15 }); // Generate slots every 15 mins for more flexibility
      }
      
      const filteredSlots = potentialSlots.filter(slot => {
        const slotStart = parse(slot, 'HH:mm', day);
        const slotEnd = add(slotStart, { minutes: durationInMinutes });
        
        if (isBefore(slotStart, new Date())) return false;
        if (slotEnd > end) return false;

        return !existingBookings.some(booking => {
            return (slotStart < booking.end && slotEnd > booking.start);
        });
      });
      
      setAvailableSlots(filteredSlots);
      setLoading(false);
    };

    generateAndFilterSlots();
  }, [day, durationInMinutes, businessId, workingHours]);

  return { availableSlots, loadingSlots: loading };
}


export default function BookingCalendar({ calendarSettings, businessId, businessOwnerId }: BookingCalendarProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('');
  
  const { user } = useAuth();
  const { toast } = useToast();
  
  const isAppointmentMode = calendarSettings.type === 'appointments';

  const currentTypes = useMemo(() => {
    if (isAppointmentMode) {
      return calendarSettings.appointmentTypes?.map(t => ({ name: t.value, duration: calendarSettings.slotDuration || 30 })) || [];
    }
    return calendarSettings.reservationTypes || [];
  }, [isAppointmentMode, calendarSettings]);

  const hasTypes = currentTypes.length > 0;
  
  const selectedDuration = useMemo(() => {
    if (!selectedType) {
        return isAppointmentMode ? calendarSettings.slotDuration : calendarSettings.reservationDuration;
    }
    const foundType = currentTypes.find(t => t.name === selectedType);
    return foundType?.duration || (isAppointmentMode ? calendarSettings.slotDuration : calendarSettings.reservationDuration);
  }, [selectedType, currentTypes, isAppointmentMode, calendarSettings]);

  const { availableSlots, loadingSlots } = useAvailableSlots(date, calendarSettings.workingHours, selectedDuration, businessId);

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      clientName: user?.displayName || '',
      clientEmail: user?.email || '',
      clientPhone: '',
      appointmentType: '',
      referralSource: '',
      notes: '',
    },
  });

  useEffect(() => {
    form.reset({
      clientName: user?.displayName || '',
      clientEmail: user?.email || '',
      clientPhone: '',
      appointmentType: selectedType,
      referralSource: '',
      notes: '',
    });
  }, [user, form, selectedType]);

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate && isBefore(selectedDate, startOfDay(new Date()))) {
        return;
    }
    setDate(selectedDate);
    setSelectedSlot(null);
  }

  const handleSlotSelect = (slot: string) => {
    if (!user) {
        toast({
            title: 'Necesitas iniciar sesión',
            description: `Para agendar un${isAppointmentMode ? 'a cita' : 'a reservación'}, por favor inicia sesión o crea una cuenta.`,
            variant: 'destructive',
            action: <Button asChild><Link href={`/acceso?redirect=/directorio/${businessId}`}>Iniciar Sesión</Link></Button>
        });
        return;
    }
    if (hasTypes && !selectedType) {
        toast({
            title: 'Selecciona un tipo',
            description: `Por favor, elige un tipo de ${isAppointmentMode ? 'cita' : 'reserva'} antes de seleccionar un horario.`,
            variant: 'destructive',
        });
        return;
    }
    setSelectedSlot(slot);
    form.setValue('appointmentType', selectedType);
  }

  async function onSubmit(data: BookingFormData) {
      if (!user || !date || !selectedSlot) return;

      setIsSubmitting(true);
      try {
        const [hours, minutes] = selectedSlot.split(':').map(Number);
        const bookingDate = new Date(date);
        bookingDate.setHours(hours, minutes, 0, 0);

        // Objeto alineado con las reglas de Firestore
        const newBookingData = {
          clientId: user.uid,
          businessId: businessId,
          bookingDate: Timestamp.fromDate(bookingDate),
          type: data.appointmentType, // CORREGIDO: de 'appointmentType' a 'type'
          notes: data.notes || '',
          status: 'pending',
          createdAt: serverTimestamp(),
          // Campos que no estaban en la regla y que pueden ser útiles
          // pero que no se envían al crear, sino que podrían ser añadidos por el dueño
          // Por ahora los comentamos para cumplir la regla 'hasOnly'
          // clientName: data.clientName,
          // clientEmail: data.clientEmail,
          // clientPhone: data.clientPhone,
          // durationInMinutes: selectedDuration,
        };

        await addDoc(collection(db, 'businesses', businessId, 'bookings'), newBookingData);

        toast({
            title: '¡Solicitud Enviada!',
            description: `Tu ${isAppointmentMode ? 'cita' : 'reservación'} ha sido solicitada. Recibirás una notificación cuando el negocio la confirme.`,
        });
        setSelectedSlot(null);
        form.reset();

      } catch (error) {
        console.error('Error creating booking:', error);
        toast({
            title: 'Error',
            description: `No se pudo enviar tu solicitud. Por favor, inténtalo de nuevo.`,
            variant: 'destructive',
        });
      } finally {
        setIsSubmitting(false);
      }
  }

  const bookingPolicy = isAppointmentMode ? calendarSettings.paymentPolicy : calendarSettings.reservationPolicy;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleDateSelect}
            className="rounded-md border"
            locale={es}
            disabled={(d) => isBefore(d, startOfDay(new Date()))}
          />
          {hasTypes && (
            <Select onValueChange={setSelectedType} value={selectedType}>
              <SelectTrigger>
                <SelectValue placeholder={`Selecciona un tipo de ${isAppointmentMode ? 'cita' : 'reserva'}`} />
              </SelectTrigger>
              <SelectContent>
                {currentTypes.map(type => (
                  <SelectItem key={type.name} value={type.name}>
                    {type.name} ({type.duration} min)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="flex flex-col">
            <h3 className="text-lg font-semibold mb-2">
                Horarios Disponibles para <br/>
                <span className="text-primary">{date ? format(date, "EEEE, d 'de' MMMM", { locale: es }) : "..."}</span>
            </h3>
            {loadingSlots ? (
                <div className="flex items-center justify-center h-full bg-muted/50 rounded-md p-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary"/>
                </div>
            ) : availableSlots.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto max-h-72 pr-2">
                    {availableSlots.map((slot) => (
                        <Button key={slot} variant="outline" onClick={() => handleSlotSelect(slot)}>
                            {slot}
                        </Button>
                    ))}
                </div>
            ) : (
                <div className="flex items-center justify-center h-full bg-muted/50 rounded-md p-4">
                    <p className="text-muted-foreground text-center">No hay horarios disponibles para este día y duración. Por favor, selecciona otra fecha o tipo de reserva.</p>
                </div>
            )}
        </div>
      </div>

      <Sheet open={!!selectedSlot} onOpenChange={(isOpen) => !isOpen && setSelectedSlot(null)}>
        <SheetContent className="w-full max-w-lg overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-2xl font-headline">Confirmar {isAppointmentMode ? 'Cita' : 'Reservación'}</SheetTitle>
            <SheetDescription>
              Estás a punto de solicitar un espacio para el <span className="font-bold text-primary">{date ? format(date, "d 'de' MMMM", { locale: es }) : ''}</span> a las <span className="font-bold text-primary">{selectedSlot}</span>.
            </SheetDescription>
          </SheetHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {bookingPolicy && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>Política de {isAppointmentMode ? 'Cita y Pago' : 'Reservas'}</AlertTitle>
                  <AlertDescription>{bookingPolicy}</AlertDescription>
                </Alert>
              )}

              <FormField control={form.control} name="appointmentType" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de {isAppointmentMode ? 'Cita' : 'Reserva'}</FormLabel>
                  <FormControl><Input {...field} readOnly disabled /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="clientName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl><Input placeholder="Tu nombre completo" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="clientEmail" render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl><Input type="email" placeholder="tu@email.com" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="clientPhone" render={({ field }) => (
                <FormItem>
                  <FormLabel>Teléfono</FormLabel>
                  <FormControl><Input type="tel" placeholder="Tu número de teléfono" {...field} /></FormControl>
                  <FormDescription>Es importante para confirmar tu solicitud.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="referralSource" render={({ field }) => (
                <FormItem>
                  <FormLabel>¿Cómo te enteraste de nosotros? (Opcional)</FormLabel>
                  <FormControl><Input placeholder="Ej. Facebook, un amigo, etc." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="notes" render={({ field }) => (
                <FormItem>
                  <FormLabel>Notas para el negocio (Opcional)</FormLabel>
                  <FormControl><Textarea placeholder={isAppointmentMode ? "Ej. 'Soy alérgico a...', 'Necesito una consulta sobre...'" : "Ej. 'Celebración de cumpleaños'"} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <SheetFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setSelectedSlot(null)}>Cancelar</Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                  Solicitar {isAppointmentMode ? 'Cita' : 'Reservación'}
                </Button>
              </SheetFooter>
            </form>
          </Form>
        </SheetContent>
      </Sheet>
    </>
  );
}
