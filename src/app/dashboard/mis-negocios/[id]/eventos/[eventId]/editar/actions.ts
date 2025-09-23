
'use server';

import { revalidatePath } from 'next/cache';
import { adminDb, AdminTimestamp } from '@/lib/firebase/admin';
import type { EventFormData } from '@/schemas/event.schema';

type UpdateEventPayload = {
    businessId: string;
    eventId: string;
    formData: EventFormData;
}

export async function updateEventAction(payload: UpdateEventPayload): Promise<{ success: boolean; error?: string }> {
    try {
        const { businessId, eventId, formData } = payload;
        
        // Aquí podrías añadir una capa de seguridad para verificar
        // que el usuario que hace la llamada es el dueño del negocio.
        // Por simplicidad, se omite por ahora.

        const startDateTime = new Date(formData.startDate);
        const [startHours, startMinutes] = formData.startTime.split(':').map(Number);
        startDateTime.setHours(startHours, startMinutes, 0, 0);

        const endDateTime = new Date(formData.endDate);
        const [endHours, endMinutes] = formData.endTime.split(':').map(Number);
        endDateTime.setHours(endHours, endMinutes, 0, 0);

        // Construir un objeto limpio para Firestore, usando AdminTimestamp
        const eventData = {
            eventName: formData.eventName,
            description: formData.description,
            modality: formData.modality,
            location: formData.modality === 'presencial' ? formData.location : null,
            eventUrl: formData.modality === 'virtual' ? formData.eventUrl : null,
            startDate: AdminTimestamp.fromDate(startDateTime),
            endDate: AdminTimestamp.fromDate(endDateTime),
            imageUrl: formData.imageUrl || null,
            cost: formData.isFree ? 0 : formData.cost,
            isFree: formData.isFree,
            contactPhone: formData.contactPhone || null,
            contactEmail: formData.contactEmail || null,
            contactWhatsApp: formData.contactWhatsApp || null,
            contactTelegram: formData.contactTelegram || null,
            requiresReservation: formData.requiresReservation,
            reservationInfo: formData.requiresReservation ? formData.reservationInfo : null,
            capacityType: formData.capacityType,
        };

        const eventRef = adminDb.collection('businesses').doc(businessId).collection('events').doc(eventId);
        await eventRef.update(eventData);

        // Invalidar el caché de las páginas afectadas para que muestren los datos actualizados
        revalidatePath('/comunidad/eventos');
        revalidatePath(`/directorio/${businessId}`);

        return { success: true };
        
    } catch (error: any) {
        console.error('Error updating event:', error);
        return { success: false, error: 'No se pudieron guardar los cambios. ' + (error?.message || '') };
    }
}

