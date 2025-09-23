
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
        // 1. Consulta simplificada para obtener todos los eventos de la subcolección.
        const eventsQuery = query(collectionGroup(db, 'events'));
        const querySnapshot = await getDocs(eventsQuery);
        
        // 2. Obtener el inicio del día de hoy para la comparación.
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // 3. Filtrar y ordenar en el código, que es más robusto.
        const events = querySnapshot.docs
            .map(doc => {
                const data = doc.data();
                
                // Si falta la fecha de inicio o no es un Timestamp válido, el evento se descarta.
                if (!data.startDate || !(data.startDate instanceof Timestamp)) {
                    return null;
                }
                const startDate = data.startDate.toDate();

                // Si el evento ya terminó (es anterior a hoy), no lo incluimos
                if (startDate < today) {
                    return null;
                }

                // Si la fecha de fin no es un Timestamp, usamos la fecha de inicio como respaldo.
                const endDate = (data.endDate instanceof Timestamp) 
                    ? data.endDate.toDate() 
                    : startDate;

                return {
                    id: doc.id,
                    ...data,
                    // Aseguramos que las fechas se conviertan a ISO strings para pasarlas al cliente
                    startDate: startDate.toISOString(),
                    endDate: endDate.toISOString(),
                } as Event;
            })
            .filter((event): event is Event => event !== null); // Filtramos los nulos (inválidos o pasados)

        // 4. Ordenar los eventos filtrados por fecha de inicio
        events.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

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
