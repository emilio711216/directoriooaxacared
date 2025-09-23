
import { collectionGroup, getDocs, query, orderBy, Timestamp, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import EventCard from '@/components/event-card';

// Define a type that matches the structure from EventCard, but for this page's context
type Event = {
    id: string;
    eventName: string;
    description: string;
    location: string;
    startDate: string;
    endDate: string;
    imageUrl?: string;
    cost: number;
    isFree: boolean;
    capacity?: number;
    isUnlimitedCapacity: boolean;
};

async function getAllEvents(): Promise<Event[]> {
    try {
        const eventsRef = collectionGroup(db, 'events');
        // Query for events that are not in the past, ordered by their start date
        const q = query(eventsRef, where('startDate', '>=', new Date()), orderBy('startDate', 'asc'));
        const querySnapshot = await getDocs(q);

        const events = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                // Ensure Timestamps are converted to ISO strings
                startDate: (data.startDate as Timestamp).toDate().toISOString(),
                endDate: (data.endDate as Timestamp).toDate().toISOString(),
            } as Event;
        });

        return events;
    } catch (error) {
        console.error("Error fetching all events:", error);
        return [];
    }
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
