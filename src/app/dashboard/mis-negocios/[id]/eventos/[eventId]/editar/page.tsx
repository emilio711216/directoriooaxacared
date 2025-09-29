
'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import EventForm from '@/app/dashboard/mis-negocios/[id]/eventos/event-form';

function EditEventPage() {
    const params = useParams();
    const eventId = params.eventId as string;

    return <EventForm eventId={eventId} />;
}

export default function EditEventPageWrapper() {
    return (
        <Suspense fallback={
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Cargando editor de evento...</p>
            </div>
        }>
            <EditEventPage />
        </Suspense>
    );
}
