
// app/comunidad/eventos/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import EventCard from '@/components/event-card';
import { Loader2 } from 'lucide-react';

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
        const businessesSnapshot = await getDocs(collection(db, 'businesses'));
        const allEvents: Event[] = [];

        // Use Promise.all for parallel fetching of events for each business
        await Promise.all(businessesSnapshot.docs.map(async (businessDoc) => {
          const eventsQuery = query(
            collection(db, 'businesses', businessDoc.id, 'events'),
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
                    requiresReservation: !!data.requiresReservation,
                    reservationInfo: data.reservationInfo ?? undefined,
                });
            }
          });
        }));
        
        // Correctly filter for upcoming events after all have been fetched
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set to the beginning of the current day

        const upcomingEvents = allEvents
          .filter(event => {
            const eventStartDate = new Date(event.startDate);
            // The event is upcoming if its start date is on or after today
            return eventStartDate >= today;
          })
          // Sort all upcoming events together by start date
          .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

        setEvents(upcomingEvents);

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
        <div className="py-20 text-center text-muted-foreground">
          <h3 className="text-xl font-semibold">No hay eventos próximos</h3>
          <p>Vuelve a consultar pronto para ver nuevos eventos publicados por la comunidad.</p>
        </div>
      )}
    </div>
  );
}
