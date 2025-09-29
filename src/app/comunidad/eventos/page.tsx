
'use client';

import { collectionGroup, getDocs, query, where, orderBy, Timestamp, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar as CalendarIcon, MapPin, Building, ExternalLink, Globe, Info, Clock, Ticket } from 'lucide-react';
import Image from 'next/image';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';

const convertTimestamp = (timestamp: any) => {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate();
    }
    if (timestamp instanceof Date) {
        return timestamp;
    }
    return new Date(); 
};


function useEvents() {
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function getAllEvents() {
            try {
                const eventsQuery = query(
                    collectionGroup(db, 'events'), 
                    where('status', '==', 'active'),
                    where('startDate', '>', Timestamp.now()),
                    orderBy('startDate', 'asc')
                );

                const eventsSnapshot = await getDocs(eventsQuery);
                const eventsData = [];

                for (const eventDoc of eventsSnapshot.docs) {
                    const eventData = eventDoc.data();
                    const businessRef = eventDoc.ref.parent.parent;
                    if (businessRef) {
                        const businessSnap = await getDoc(businessRef);
                        if (businessSnap.exists()) {
                            const businessData = businessSnap.data();
                            eventsData.push({
                                id: eventDoc.id,
                                ...eventData,
                                businessName: businessData.name || 'Nombre no disponible',
                                businessLogo: businessData.images?.logoUrl || null,
                                businessId: businessRef.id,
                                startDate: eventData.startDate ? convertTimestamp(eventData.startDate) : null,
                                endDate: eventData.endDate ? convertTimestamp(eventData.endDate) : null,
                            });
                        }
                    }
                }
                setEvents(eventsData);
            } catch(error) {
                console.error("Error fetching events:", error);
            } finally {
                setLoading(false);
            }
        }
        getAllEvents();
    }, []);

    return { events, loading };
}

export default function EventsPage() {
    const { events, loading } = useEvents();
    const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
    
    if (loading) {
        return (
             <div className="container mx-auto px-4 py-12">
                <Card className="mb-8 bg-gradient-to-r from-blue-500/10 to-transparent border-l-4 border-blue-500">
                    <CardHeader className="text-center">
                        <div className="flex items-center justify-center gap-4">
                            <CalendarIcon className="h-10 w-10 text-blue-500" />
                            <div>
                                 <CardTitle className="text-3xl font-headline">Agenda de Eventos de la Comunidad</CardTitle>
                                <CardDescription className="text-lg">Descubre talleres, conciertos, inauguraciones y más.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                </Card>
                 <div className="space-y-6">
                    {Array.from({length: 3}).map((_, i) => (
                        <Card key={i}><CardContent className="p-6"><Skeleton className="h-24" /></CardContent></Card>
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-12">
            <Card className="mb-8 bg-gradient-to-r from-blue-500/10 to-transparent border-l-4 border-blue-500">
                <CardHeader className="text-center">
                    <div className="flex items-center justify-center gap-4">
                        <CalendarIcon className="h-10 w-10 text-blue-500" />
                        <div>
                             <CardTitle className="text-3xl font-headline">Agenda de Eventos de la Comunidad</CardTitle>
                            <CardDescription className="text-lg">Descubre talleres, conciertos, inauguraciones y más.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            <div className="space-y-6">
                {events.length > 0 ? events.map((event: any) => (
                    <Card key={event.id} id={event.id} className="hover:shadow-md transition-shadow duration-200 overflow-hidden">
                         <CardContent className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                           <div className="md:col-span-3 flex items-start gap-4">
                               <div className="text-center flex-shrink-0 border p-2 rounded-lg w-20">
                                   <p className="text-sm text-blue-500 font-semibold uppercase tracking-wide">{format(event.startDate, 'MMM', { locale: es })}</p>
                                   <p className="text-3xl font-bold">{format(event.startDate, 'd')}</p>
                               </div>
                               <div>
                                   <h3 className="text-xl font-semibold">
                                       <button onClick={() => setSelectedEvent(event)} className="text-left hover:underline">{event.title}</button>
                                    </h3>
                                   <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                                       <Building size={14} />
                                        <Link href={`/directorio/${event.businessId}`} className="hover:underline">{event.businessName}</Link>
                                   </div>
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                                       <MapPin size={14} />
                                       <span>{event.location}{event.isOnline && ' (En Línea)'}</span>
                                   </div>
                                    <div className="flex items-center gap-2 text-blue-500 font-medium text-sm mt-1">
                                       <CalendarIcon size={14} />
                                       <span>{format(event.startDate, "EEEE, h:mm a", { locale: es })}</span>
                                   </div>
                               </div>
                           </div>
                           <div className="md:col-span-1 flex flex-col items-start md:items-end gap-2">
                                <Button onClick={() => setSelectedEvent(event)}>Ver Detalles</Button>
                                <p className="text-xs text-muted-foreground mt-2">Organizado por {event.businessName}</p>
                           </div>
                        </CardContent>
                    </Card>
                )) : (
                    <div className="text-center py-16 border rounded-lg">
                        <Globe className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-semibold">No hay eventos próximos</h3>
                        <p className="mt-2 text-sm text-muted-foreground">Por el momento no hay eventos programados. ¡Vuelve a revisar pronto!</p>
                    </div>
                )}
            </div>
             <Sheet open={!!selectedEvent} onOpenChange={(isOpen) => !isOpen && setSelectedEvent(null)}>
                <SheetContent className="w-full max-w-lg overflow-y-auto">
                    {selectedEvent && (
                        <>
                            <SheetHeader className="mb-6">
                                <SheetTitle className="text-2xl font-headline">{selectedEvent.title}</SheetTitle>
                                <SheetDescription>
                                    Organizado por <Link href={`/directorio/${selectedEvent.businessId}`} className="font-bold text-primary hover:underline">{selectedEvent.businessName}</Link>
                                </SheetDescription>
                            </SheetHeader>
                            <div className="space-y-6">
                                <div>
                                    <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Clock size={18}/> Fecha y Hora</h4>
                                    <p className="text-muted-foreground">
                                        Inicia: <span className="font-medium">{format(selectedEvent.startDate, "PPPP, h:mm a", { locale: es })}</span>
                                    </p>
                                    {selectedEvent.endDate && (
                                         <p className="text-muted-foreground">
                                            Termina: <span className="font-medium">{format(selectedEvent.endDate, "PPPP, h:mm a", { locale: es })}</span>
                                        </p>
                                    )}
                                </div>
                                <Separator/>
                                <div>
                                    <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><MapPin size={18}/> Ubicación</h4>
                                    <p className="text-muted-foreground">{selectedEvent.location}</p>
                                    {selectedEvent.isOnline && <Badge className="mt-2">Evento en Línea</Badge>}
                                </div>
                                <Separator/>
                                 <div>
                                    <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Info size={18}/> Sobre el evento</h4>
                                    <p className="text-muted-foreground whitespace-pre-wrap">{selectedEvent.description}</p>
                                </div>

                                {selectedEvent.url && (
                                    <SheetFooter className="mt-8">
                                        <Button asChild className="w-full">
                                            <a href={selectedEvent.url} target="_blank" rel="noopener noreferrer">Más Información / Registro <ExternalLink className="ml-2 h-4 w-4"/></a>
                                        </Button>
                                    </SheetFooter>
                                )}
                            </div>
                        </>
                    )}
                </SheetContent>
             </Sheet>
        </div>
    );
}
