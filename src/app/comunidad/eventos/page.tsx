// app/comunidad/eventos/page.tsx
export const runtime = 'nodejs';

import { adminDb } from '@/lib/firebase/admin';
import EventCard from '@/components/event-card';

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
};

// Robust Timestamp guard (works for Admin and Web SDK)
const isTs = (v: any): v is { toDate: () => Date } =>
  v && typeof v.toDate === 'function';

async function getAllEvents(): Promise<Event[]> {
  // Get all events ordered by start date.
  // This simple query does not require a manual composite index.
  const snap = await adminDb
    .collectionGroup('events')
    .orderBy('startDate', 'asc')
    .get();

  const allEvents: Event[] = [];
  for (const doc of snap.docs) {
    const data = doc.data();

    // Filter out malformed documents that don't have a date
    if (!isTs(data.startDate)) continue;
    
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
    });
  }

  // Now, filter past events in the server code.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEvents = allEvents.filter(event => {
    const eventStartDate = new Date(event.startDate);
    return eventStartDate >= today;
  });

  return upcomingEvents;
}

export default async function EventsPage() {
  const events = await getAllEvents();

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 text-center font-headline text-4xl font-bold text-foreground">
        Próximos Eventos en Oaxaca
      </h1>
      {events.length > 0 ? (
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
