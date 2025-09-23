
'use client';

import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, Globe, Users, Laptop, Phone, Mail, BookmarkCheck, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

// Define el tipo para un solo evento, coincidiendo con la estructura de datos
// Esperamos cadenas de fecha ISO del componente del servidor
type Event = {
    id: string;
    eventName: string;
    description: string;
    modality: 'presencial' | 'virtual';
    location: string | null;
    eventUrl?: string;
    startDate: string | Date | null;
    endDate: string | Date | null;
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

interface EventCardProps {
  event: Event;
}

const WhatsappIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500 fill-current">
        <path d="M12.04 2.01A10.01 10.01 0 0 0 2 12.05a10.01 10.01 0 0 0 10.04 10.03c5.52 0 10.03-4.51 10.03-10.03S17.56 2.01 12.04 2.01zM17.6 15.2c-.23.41-.85.75-1.48.85-.56.09-1.23.04-1.88-.22-1.42-.56-2.6-1.35-3.57-2.32l-.12-.12c-.97-.97-1.76-2.15-2.32-3.57-.27-.65-.32-1.32-.22-1.88.1-.63.44-1.25.85-1.48.2-.12.43-.17.66-.17.36 0 .73.11 1.05.34l.05.03c.52.37.95.83 1.34 1.39l.12.16c.38.54.19 1.28-.35 1.66l-.5.38c-.29.21-.4.57-.21.86.53.81 1.25 1.53 2.06 2.06.29.2.65.08.86-.21l.38-.5c.38-.54 1.12-.73 1.66-.35l.16.12c.56.39 1.02.82 1.39 1.34l.03.05c.23.32.34.69.34 1.05 0 .23-.05.46-.17.66z"/>
    </svg>
)

const TelegramIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-sky-500 fill-current">
        <path d="m9.417 15.181-.397 5.584c.568 0 .814-.244 1.109-.537l2.663-2.545 5.518 4.041c1.012.564 1.725.267 1.998-.931l3.622-16.972.001-.001c.321-1.496-.541-2.081-1.527-1.714l-21.29 8.151c-1.453.564-1.431 1.374-.247 1.741l5.443 1.693 12.643-7.911c.595-.394 1.136-.176.691.218z"/>
    </svg>
)

// Función para formatear el rango de fechas de manera atractiva
const formatDateRange = (start: Date, end: Date): string => {
    const isSameDay = format(start, 'yyyy-MM-dd') === format(end, 'yyyy-MM-dd');
    
    if (isSameDay) {
        return format(start, "d 'de' MMMM, yyyy", { locale: es });
    } else {
        const startFormat = format(start, 'd MMM');
        const endFormat = format(end, "d MMM, yyyy");
        return `${startFormat} - ${endFormat}`;
    }
};

// Función para formatear el rango de tiempo
const formatTimeRange = (start: Date, end: Date): string => {
    const startTime = format(start, 'HH:mm', { locale: es });
    const endTime = format(end, 'HH:mm', { locale: es });
    return `${startTime} - ${endTime} hrs`;
};

export default function EventCard({ event }: EventCardProps) {
  // Convierte cadenas ISO o mantiene objetos Date para el formato
  const startDate = event.startDate ? new Date(event.startDate) : null;
  const endDate = event.endDate ? new Date(event.endDate) : null;

  if (!startDate || !endDate) {
    // O renderiza alguna UI de respaldo
    return null;
  }

  return (
    <Card className="flex flex-col md:flex-row overflow-hidden transition-shadow hover:shadow-lg">
      {event.imageUrl && (
        <div className="relative h-48 w-full md:h-auto md:w-56 flex-shrink-0">
          <Image
            src={event.imageUrl}
            alt={event.eventName}
            fill
            className="object-cover"
          />
        </div>
      )}
      <CardContent className="p-4 flex flex-col justify-between flex-grow">
        <div>
          <div className="flex justify-between items-start">
            <h3 className="text-lg font-bold text-foreground">{event.eventName}</h3>
             <Badge variant="outline" className="capitalize flex items-center gap-1.5 ml-2 flex-shrink-0">
                {event.modality === 'presencial' ? <MapPin className="h-3 w-3" /> : <Laptop className="h-3 w-3" />}
                <span>{event.modality}</span>
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{event.description}</p>
          
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{formatDateRange(startDate, endDate)}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4 text-primary" />
                <span>{formatTimeRange(startDate, endDate)}</span>
            </div>
            {event.modality === 'presencial' && event.location && (
                <div className="flex items-start gap-2 text-muted-foreground sm:col-span-2">
                    <MapPin className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>{event.location}</span>
                </div>
            )}
            {event.modality === 'virtual' && event.eventUrl && (
                 <div className="flex items-center gap-2 text-muted-foreground">
                    <Globe className="h-4 w-4 text-primary" />
                    <a href={event.eventUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary truncate">
                        Enlace al evento
                    </a>
                </div>
            )}
            {event.contactPhone && (
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4 text-primary" />
                    <a href={`tel:${event.contactPhone}`} className="hover:underline">{event.contactPhone}</a>
                </div>
            )}
            {event.contactWhatsApp && (
                <div className="flex items-center gap-2 text-muted-foreground">
                    <WhatsappIcon />
                    <a href={`https://wa.me/${event.contactWhatsApp}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{event.contactWhatsApp}</a>
                </div>
            )}
            {event.contactTelegram && (
                <div className="flex items-center gap-2 text-muted-foreground">
                    <TelegramIcon />
                    <a href={`https://t.me/${event.contactTelegram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{event.contactTelegram}</a>
                </div>
            )}
            {event.contactEmail && (
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4 text-primary" />
                    <a href={`mailto:${event.contactEmail}`} className="hover:underline truncate">{event.contactEmail}</a>
                </div>
            )}
          </div>
        </div>

        <div className="flex items-end justify-between gap-2 mt-4 pt-3 border-t">
           <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span className="capitalize">{event.capacityType === 'limitado' ? 'Cupo limitado' : 'Cupo ilimitado'}</span>
                </div>
                {event.requiresReservation && (
                    <div className="flex items-start gap-2 text-foreground font-medium">
                        <BookmarkCheck className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>
                            Requiere reserva
                            {event.reservationInfo && <p className="text-xs font-normal text-muted-foreground">{event.reservationInfo}</p>}
                        </span>
                    </div>
                )}
           </div>
          <Badge variant={event.isFree ? 'default' : 'secondary'} className="text-sm flex-shrink-0">
            {event.isFree ? 'Gratis' : `$${event.cost.toFixed(2)} MXN`}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
