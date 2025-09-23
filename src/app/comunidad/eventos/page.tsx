
import { collectionGroup, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import EventCard from '@/components/event-card';

// Define a type that matches the structure from EventCard, but for this page's context
type Event = {
    id: string;
    eventName: string;
    description: string;
    modality: 'presencial' | 'virtual';
    location: string;
    eventUrl?: string;
    startDate: string;
    endDate: string;
    imageUrl?: string;
    cost: number;
    isFree: boolean;
    capacityType: 'limitado' | 'ilimitado';
};

async function getAllEvents(): Promise<Event[]> {
    try {
        const eventsRef = collectionGroup(db, 'events');
        // Simplificamos la consulta para evitar la necesidad de un índice compuesto complejo.
        // Primero ordenamos por fecha de inicio.
        const q = query(eventsRef, orderBy('startDate', 'asc'));
        const querySnapshot = await getDocs(q);
        const now = new Date();

        const events = querySnapshot.docs
            .map(doc => {
                const data = doc.data();
                // Aseguramos que las fechas se conviertan a objetos Date para filtrar
                const endDate = data.endDate instanceof Timestamp ? data.endDate.toDate() : new Date(data.endDate);
                
                // Si el evento ya terminó, no lo incluimos
                if (endDate < now) {
                    return null;
                }

                return {
                    id: doc.id,
                    ...data,
                    // Aseguramos que las fechas se conviertan a ISO strings para pasarlas al cliente
                    startDate: (data.startDate as Timestamp).toDate().toISOString(),
                    endDate: endDate.toISOString(),
                } as Event;
            })
            .filter((event): event is Event => event !== null); // Filtramos los nulos (eventos pasados)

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
