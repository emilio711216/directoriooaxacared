'use server';

import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { EventFormData } from '@/schemas/event.schema';

export async function updateEventAction(payload: { businessId: string; eventId: string; formData: EventFormData; }): Promise<{ success: boolean; error?: string }> {
    try {
        const { businessId, eventId, formData } = payload;
        
        const startDateTime = new Date(formData.startDate);
        const [startHours, startMinutes] = formData.startTime.split(':').map(Number);
        startDateTime.setHours(startHours, startMinutes, 0, 0);

        const endDateTime = new Date(formData.endDate);
        const [endHours, endMinutes] = formData.endTime.split(':').map(Number);
        endDateTime.setHours(endHours, endMinutes, 0, 0);

        const eventData = {
            eventName: formData.eventName,
            description: formData.description,
            modality: formData.modality,
            location: formData.modality === 'presencial' ? formData.location : null,
            eventUrl: formData.modality === 'virtual' ? formData.eventUrl : null,
            startDate: startDateTime,
            endDate: endDateTime,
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
            updatedAt: serverTimestamp(),
        };

        const eventRef = doc(db, 'businesses', businessId, 'events', eventId);
        await updateDoc(eventRef, eventData);
        
        return { success: true };
        
    } catch (error: any) {
        console.error('Error updating event:', error);
        return { success: false, error: `No se pudieron guardar los cambios: ${error.message}` };
    }
}
