// app/comunidad/eventos/page.tsx
export const runtime = 'nodejs';

import { adminDb } from '@/lib/firebase/admin';
import EventCard from '@/components/event-card';

// Ajusta el tipo para permitir null en location (eventos virtuales)
type Event = {
  id: string;
  eventName: string;
  description: string;
  modality: 'presencial' | 'virtual';
  location: string | null;
  eventUrl?: string;
  startDate: string; // ISO string para serializar a cliente
  endDate: string;   // ISO string para serializar a cliente
  imageUrl?: string;
  cost: number;
  isFree: boolean;
  capacityType: 'limitado' | 'ilimitado';
};

// Guard de Timestamp robusto (sirve para Admin y Web SDK)
const isTs = (v: any): v is { toDate: () => Date } =>
  v && typeof v.toDate === 'function';

async function getAllEvents(): Promise<Event[]> {
  // Obtenemos todos los eventos ordenados por fecha de inicio.
  // Esta consulta simple no requiere un índice compuesto manual.
  const snap = await adminDb
    .collectionGroup('events')
    .orderBy('startDate', 'asc')
    .get();

  const allEvents: Event[] = [];
  for (const doc of snap.docs) {
    const data = doc.data();

    // Filtramos documentos mal formados que no tengan fecha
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

  // Ahora, filtramos los eventos pasados en el código del servidor.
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
