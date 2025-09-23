
'use client';

import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, Globe, Users, Laptop } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

// Define the type for a single event, matching the data structure
// We expect ISO date strings from the server component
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
};

interface EventCardProps {
  event: Event;
}

// Function to format the date range beautifully
const formatDateRange = (start: Date, end: Date): string => {
    const isSameDay = format(start, 'yyyy-MM-dd') === format(end, 'yyyy-MM-dd');
    
    if (isSameDay) {
        return format(start, 'd \'de\' MMMM, yyyy', { locale: es });
    } else {
        const startFormat = format(start, 'd MMM');
        const endFormat = format(end, 'd MMM, yyyy');
        return `${startFormat} - ${endFormat}`;
    }
};

// Function to format the time range
const formatTimeRange = (start: Date, end: Date): string => {
    const startTime = format(start, 'HH:00', { locale: es });
    const endTime = format(end, 'HH:00', { locale: es });
    return `${startTime} - ${endTime} hrs`;
};

export default function EventCard({ event }: EventCardProps) {
  // Convert ISO strings or keep Date objects for formatting
  const startDate = event.startDate ? new Date(event.startDate) : null;
  const endDate = event.endDate ? new Date(event.endDate) : null;

  if (!startDate || !endDate) {
    // Or render some fallback UI
    return null;
  }

  return (
    <Card className="flex flex-col md:flex-row overflow-hidden transition-shadow hover:shadow-lg">
      {event.imageUrl && (
        <div className="relative h-48 w-full md:h-auto md:w-48 flex-shrink-0">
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
          
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{formatDateRange(startDate, endDate)}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4 text-primary" />
                <span>{formatTimeRange(startDate, endDate)}</span>
            </div>
            {event.modality === 'presencial' && event.location && (
                <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span>{event.location}</span>
                </div>
            )}
            {event.modality === 'virtual' && event.eventUrl && (
                 <div className="flex items-center gap-2 text-muted-foreground">
                    <Globe className="h-4 w-4 text-primary" />
                    <a href={event.eventUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">
                        Enlace al evento
                    </a>
                </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t">
           <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span className="capitalize">{event.capacityType === 'limitado' ? 'Cupo limitado' : 'Cupo ilimitado'}</span>
            </div>
          <Badge variant={event.isFree ? 'default' : 'secondary'} className="text-sm">
            {event.isFree ? 'Gratis' : `$${event.cost.toFixed(2)} MXN`}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
