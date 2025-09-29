
'use client';

import { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/auth-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, PlusCircle, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Event } from '@/types/event';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ManageEventsPage() {
  const { user, loading: authLoading } = useAuth();
  const params = useParams();
  const businessId = params.id as string;
  
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !businessId) {
        setLoading(false);
        return;
    };

    const fetchEvents = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, `businesses/${businessId}/events`), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const businessEvents = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                startDate: data.startDate?.toDate(),
                endDate: data.endDate?.toDate(),
                createdAt: data.createdAt?.toDate(),
            } as Event
        });
        setEvents(businessEvents);
      } catch (error) {
        console.error("Error fetching events: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [user, businessId]);

  if (loading || authLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Gestionar Eventos</h1>
            <p className="text-muted-foreground">Publica, edita y administra tus próximos eventos.</p>
        </div>
         <Button asChild>
            <Link href={`/dashboard/mis-negocios/${businessId}/eventos/crear`}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Crear Nuevo Evento
            </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mis Eventos</CardTitle>
          <CardDescription>
            Listado de todos los eventos que has publicado para este negocio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <h3 className="text-xl font-semibold">No has publicado ningún evento</h3>
              <p className="mt-2">¡Crea un evento para atraer más gente a tu negocio!</p>
            </div>
          ) : (
            <div className="space-y-4">
                {events.map(event => (
                    <Card key={event.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4">
                        <div className="flex-grow mb-4 sm:mb-0">
                            <h4 className="font-semibold text-lg">{event.title}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                <Badge variant={event.status === 'active' ? 'secondary' : 'outline'}>{event.status}</Badge>
                                {event.startDate && <span>Inicia: {format(event.startDate, "d 'de' LLLL, yyyy 'a las' h:mm a", { locale: es })}</span>}
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <Button variant="outline" size="sm" asChild>
                                <Link href={`/dashboard/mis-negocios/${businessId}/eventos/${event.id}/editar`}>
                                    <Edit className="mr-2 h-4 w-4"/>
                                    Editar
                                </Link>
                            </Button>
                             <Button variant="destructive" size="sm">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Cancelar
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
