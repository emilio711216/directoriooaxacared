// app/comunidad/eventos/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { collectionGroup, getDocs, orderBy, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import EventCard from '@/components/event-card';
import { Loader2, CalendarHeart } from 'lucide-react';

// Adjust the type to allow null in location (virtual events)
type Event = {
  id: string;
  eventName: string;
  description: string;
  modality: 'presencial' | 'virtual';
  location: string | null;
  eventUrl?: string;
  startDate: string; // ISO string to serialize to client
  endDate: string;   // ISO string to serialize to client
  imageUrl?: string;
  cost: number;
  isFree: boolean;
  capacityType: 'limitado' | 'ilimitado';
  contactPhone?: string;
  contactEmail?: string;
  contactWhatsApp?: string;
  contactTelegram?: string;
  requiresReservation?: boolean;
  reservationInfo?: string;
};

// Robust Timestamp guard (works for Admin and Web SDK)
const isTs = (v: any): v is { toDate: () => Date } =>
  v && typeof v.toDate === 'function';


export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAllEvents() {
      setLoading(true);
      try {
        const allEvents: Event[] = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set to the beginning of the current day

        // Esta es una query de grupo de colecciones.
        // Necesitará un índice en Firestore que puedes crear desde el enlace del error en la consola.
        const eventsQuery = query(
            collectionGroup(db, 'events'),
            where('startDate', '>=', today),
            orderBy('startDate', 'asc')
        );
        const eventsSnapshot = await getDocs(eventsQuery);
        
        eventsSnapshot.forEach(doc => {
            const data = doc.data();
            // Strict check: only process events with a valid startDate
            if (isTs(data.startDate)) {
                const start = data.startDate.toDate();
                const end = isTs(data.endDate) ? data.endDate.toDate() : start;

                allEvents.push({
                    id: doc.id,
                    eventName: data.eventName ?? '',
                    description: data.description ?? '',
                    modality: data.modality === 'virtual' ? 'virtual' : 'presencial',
                    location: data.modality === 'presencial' ? (data.location ?? '') : null,
                    eventUrl: data.modality === 'virtual' ? data.eventUrl ?? '' : undefined,
                    startDate: start.toISOString(),
                    endDate: end.toISOString(),
                    imageUrl: data.imageUrl ?? undefined,
                    cost: typeof data.cost === 'number' ? data.cost : 0,
                    isFree: !!data.isFree,
                    capacityType: data.capacityType === 'ilimitado' ? 'ilimitado' : 'limitado',
                    contactPhone: data.contactPhone ?? undefined,
                    contactEmail: data.contactEmail ?? undefined,
                    contactWhatsApp: data.contactWhatsApp ?? undefined,
                    contactTelegram: data.contactTelegram ?? undefined,
                    requiresReservation: !!data.requiresReservation,
                    reservationInfo: data.reservationInfo ?? undefined,
                });
            }
        });

        setEvents(allEvents);

      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchAllEvents();
  }, []);


  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 text-center font-headline text-4xl font-bold text-foreground">
        Próximos Eventos en Oaxaca
      </h1>
      {loading ? (
         <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
         </div>
      ) : events.length > 0 ? (
        <div className="mx-auto max-w-4xl space-y-6">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center text-muted-foreground bg-secondary/50 rounded-lg">
          <CalendarHeart className="mx-auto h-12 w-12 text-primary" />
          <h3 className="mt-4 text-xl font-semibold">No hay eventos próximos</h3>
          <p className="mt-2">Vuelve a consultar pronto para ver nuevos eventos publicados por la comunidad.</p>
        </div>
      )}
    </div>
  );
}
