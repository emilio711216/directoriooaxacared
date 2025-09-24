
'use client';

import { useState } from 'react';
import { add, format, isBefore, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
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
} from '@/components/ui/form';

interface CalendarSettings {
  slotDuration: number;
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
  Domingo: 0,
  Lunes: 1,
  Martes: 2,
  Miércoles: 3,
  Jueves: 4,
  Viernes: 5,
  Sábado: 6,
};

const bookingFormSchema = z.object({
  clientName: z.string().min(2, { message: 'Tu nombre es requerido.' }),
  clientEmail: z.string().email({ message: 'Por favor, introduce un email válido.' }),
  notes: z.string().max(500, { message: 'Las notas no pueden exceder los 500 caracteres.' }).optional(),
});

type BookingFormData = z.infer<typeof bookingFormSchema>;


function generateTimeSlots(
  day: Date,
  workingHours: CalendarSettings['workingHours'],
  slotDuration: number
): string[] {
  const dayOfWeek = day.getDay();
  const daySettings = workingHours.find(
    (wh) => dayNameToIndex[wh.day] === dayOfWeek
  );

  if (!daySettings || !daySettings.isOpen || !daySettings.open || !daySettings.close) {
    return [];
  }

  const slots = [];
  const start = new Date(day);
  const [startHour, startMinute] = daySettings.open.split(':').map(Number);
  start.setHours(startHour, startMinute, 0, 0);

  const end = new Date(day);
  const [endHour, endMinute] = daySettings.close.split(':').map(Number);
  end.setHours(endHour, endMinute, 0, 0);

  let currentSlot = start;

  while (currentSlot < end) {
    slots.push(format(currentSlot, 'HH:mm'));
    currentSlot = add(currentSlot, { minutes: slotDuration });
  }

  return slots;
}

export default function BookingCalendar({ calendarSettings, businessId, businessOwnerId }: BookingCalendarProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      clientName: user?.displayName || '',
      clientEmail: user?.email || '',
      notes: '',
    },
  });
   
  // Update form defaults when user logs in/out
  useState(() => {
    form.reset({
      clientName: user?.displayName || '',
      clientEmail: user?.email || '',
      notes: '',
    });
  });

  const selectedDayWorkingHours = date ? calendarSettings.workingHours.find(
    (wh) => dayNameToIndex[wh.day] === date.getDay()
  ) : null;
  
  const timeSlots = date
    ? generateTimeSlots(
        date,
        calendarSettings.workingHours,
        calendarSettings.slotDuration
      )
    : [];

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate && isBefore(selectedDate, startOfDay(new Date()))) {
        return; // Don't allow selecting past dates
    }
    setDate(selectedDate);
    setSelectedSlot(null); // Reset selected slot when date changes
  }

  const handleSlotSelect = (slot: string) => {
    if (!user) {
        toast({
            title: 'Necesitas iniciar sesión',
            description: 'Para agendar una cita, por favor inicia sesión o crea una cuenta.',
            variant: 'destructive',
            action: <Button asChild><Link href={`/acceso?redirect=/directorio/${businessId}`}>Iniciar Sesión</Link></Button>
        });
        return;
    }
    setSelectedSlot(slot);
  }

  async function onSubmit(data: BookingFormData) {
      if (!user || !date || !selectedSlot) return;

      setIsSubmitting(true);
      try {
        const [hours, minutes] = selectedSlot.split(':').map(Number);
        const bookingDate = new Date(date);
        bookingDate.setHours(hours, minutes, 0, 0);

        await addDoc(collection(db, 'businesses', businessId, 'bookings'), {
          businessId,
          businessOwnerId,
          clientId: user.uid,
          clientName: data.clientName,
          clientEmail: data.clientEmail,
          bookingDate,
          slotTime: selectedSlot,
          status: 'pending',
          notes: data.notes || '',
          createdAt: serverTimestamp(),
        });

        toast({
            title: '¡Solicitud Enviada!',
            description: 'Tu cita ha sido solicitada. Recibirás una notificación cuando el negocio la confirme.',
        });
        setSelectedSlot(null);
        form.reset();

      } catch (error) {
        console.error('Error creating booking:', error);
        toast({
            title: 'Error',
            description: 'No se pudo enviar tu solicitud de cita. Por favor, inténtalo de nuevo.',
            variant: 'destructive',
        });
      } finally {
        setIsSubmitting(false);
      }
  }


  return (
    <>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
            <Calendar
            mode="single"
            selected={date}
            onSelect={handleDateSelect}
            className="rounded-md border"
            locale={es}
            disabled={(d) => isBefore(d, startOfDay(new Date()))}
            />
        </div>
        <div className="flex flex-col">
            <h3 className="text-lg font-semibold mb-2">
                Horarios Disponibles para <br/>
                <span className="text-primary">{date ? format(date, "EEEE, d 'de' MMMM", { locale: es }) : "..."}</span>
            </h3>
            {selectedDayWorkingHours?.isOpen ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto max-h-60 pr-2">
                    {timeSlots.length > 0 ? timeSlots.map((slot) => (
                        <Button key={slot} variant="outline" onClick={() => handleSlotSelect(slot)}>
                            {slot}
                        </Button>
                    )) : (
                        <p className="col-span-full text-muted-foreground text-sm text-center py-4">No hay horarios disponibles para este día.</p>
                    )}
                </div>
            ) : (
                <div className="flex items-center justify-center h-full bg-muted/50 rounded-md p-4">
                    <p className="text-muted-foreground text-center">El negocio está cerrado este día. Por favor, selecciona otra fecha.</p>
                </div>
            )}
        </div>
        </div>

        <Sheet open={!!selectedSlot} onOpenChange={(isOpen) => !isOpen && setSelectedSlot(null)}>
            <SheetContent className="w-full max-w-lg overflow-y-auto">
                 <SheetHeader className="mb-6">
                    <SheetTitle className="text-2xl font-headline">Confirmar Cita</SheetTitle>
                    <SheetDescription>
                        Estás a punto de solicitar una cita para el <span className="font-bold text-primary">{date ? format(date, "d 'de' MMMM", { locale: es }) : ''}</span> a las <span className="font-bold text-primary">{selectedSlot}</span>.
                    </SheetDescription>
                 </SheetHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                        <FormField control={form.control} name="notes" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Notas para el negocio (Opcional)</FormLabel>
                                <FormControl><Textarea placeholder="Ej. 'Soy alérgico a...', 'Necesito una consulta sobre...'" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <SheetFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => setSelectedSlot(null)}>Cancelar</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Solicitar Cita
                            </Button>
                        </SheetFooter>
                    </form>
                  </Form>
            </SheetContent>
        </Sheet>
    </>
  );
}

