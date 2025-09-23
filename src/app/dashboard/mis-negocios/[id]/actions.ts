'use server';

import { revalidatePath } from 'next/cache';
import { adminDb, AdminTimestamp } from '@/lib/firebase/admin';
import type { EventFormData } from '@/schemas/event.schema';
import type { CouponFormData } from '@/schemas/coupon.schema';

// --- Event Actions ---

type UpdateEventPayload = {
    businessId: string;
    eventId: string;
    formData: EventFormData;
}

export async function updateEventAction(payload: UpdateEventPayload): Promise<{ success: boolean; error?: string }> {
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
            updatedAt: AdminTimestamp.now(),
        };

        const eventAdminRef = adminDb.collection('businesses').doc(businessId).collection('events').doc(eventId);
        await eventAdminRef.update(eventData);

        revalidatePath(`/dashboard/mis-negocios/${businessId}`);
        revalidatePath(`/directorio/${businessId}`);
        revalidatePath('/comunidad/eventos');
        
        return { success: true };
        
    } catch (error: any) {
        console.error('Error updating event:', error);
        return { success: false, error: `No se pudieron guardar los cambios: ${error.message}` };
    }
}

export async function toggleEventStatusAction(businessId: string, eventId: string, currentStatus: 'active' | 'suspended'): Promise<{ success: boolean; newStatus?: 'active' | 'suspended'; error?: string }> {
    try {
        const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
        const eventRef = adminDb.collection('businesses').doc(businessId).collection('events').doc(eventId);
        await eventRef.update({ status: newStatus });
        
        revalidatePath(`/dashboard/mis-negocios/${businessId}`);
        
        return { success: true, newStatus };
    } catch(error: any) {
        console.error('Error toggling event status:', error);
        return { success: false, error: `No se pudo cambiar el estado: ${error.message}` };
    }
}

export async function deleteEventAction(businessId: string, eventId: string): Promise<{ success: boolean; error?: string }> {
     try {
        const eventRef = adminDb.collection('businesses').doc(businessId).collection('events').doc(eventId);
        await eventRef.delete();
        
        revalidatePath(`/dashboard/mis-negocios/${businessId}`);
        revalidatePath(`/directorio/${businessId}`);
        revalidatePath('/comunidad/eventos');

        return { success: true };
    } catch(error: any) {
        console.error('Error deleting event:', error);
        return { success: false, error: `No se pudo eliminar el evento: ${error.message}` };
    }
}

// --- Coupon Actions ---

export async function createCouponAction(businessId: string, userId: string, businessName: string, data: CouponFormData): Promise<{ success: boolean; error?: string }> {
    try {
        const couponData = {
            businessId: businessId,
            businessName: businessName,
            createdBy: userId,
            createdAt: AdminTimestamp.now(),
            status: 'active', // active, suspended
            
            title: data.title,
            description: data.description,
            code: data.code || null,
            validUntil: AdminTimestamp.fromDate(data.validUntil),

            discountType: data.discountType,
            discountValue: data.discountValue,
            
            isLimited: data.isLimited,
            quantity: data.isLimited ? data.quantity : null,
            claimed: 0,
        };

        const couponAdminRef = adminDb.collection('businesses').doc(businessId).collection('coupons');
        await couponAdminRef.add(couponData);

        revalidatePath(`/dashboard/mis-negocios/${businessId}`);
        revalidatePath(`/directorio/${businessId}`);
        revalidatePath('/comunidad/cupones');
        
        return { success: true };

    } catch (error: any) {
        console.error('Error creating coupon via admin:', error);
        return { success: false, error: error.message || 'Error desconocido' };
    }
}

export async function updateCouponAction(businessId: string, couponId: string, data: CouponFormData): Promise<{ success: boolean; error?: string }> {
    try {
         const couponData = {
            title: data.title,
            description: data.description,
            code: data.code || null,
            validUntil: AdminTimestamp.fromDate(data.validUntil),

            discountType: data.discountType,
            discountValue: data.discountValue,
            
            isLimited: data.isLimited,
            quantity: data.isLimited ? data.quantity : null,
            updatedAt: AdminTimestamp.now()
        };

        const couponAdminRef = adminDb.collection('businesses').doc(businessId).collection('coupons').doc(couponId);
        await couponAdminRef.update(couponData);
        
        revalidatePath(`/dashboard/mis-negocios/${businessId}`);
        revalidatePath(`/directorio/${businessId}`);
        revalidatePath('/comunidad/cupones');

        return { success: true };
    } catch(error: any) {
        console.error('Error updating coupon:', error);
        return { success: false, error: `No se pudieron guardar los cambios: ${error.message}` };
    }
}

export async function toggleCouponStatusAction(businessId: string, couponId: string, currentStatus: 'active' | 'suspended'): Promise<{ success: boolean; newStatus?: 'active' | 'suspended'; error?: string }> {
    try {
        const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
        const couponRef = adminDb.collection('businesses').doc(businessId).collection('coupons').doc(couponId);
        await couponRef.update({ status: newStatus });
        
        revalidatePath(`/dashboard/mis-negocios/${businessId}`);
        
        return { success: true, newStatus };
    } catch(error: any) {
        console.error('Error toggling coupon status:', error);
        return { success: false, error: `No se pudo cambiar el estado: ${error.message}` };
    }
}

export async function deleteCouponAction(businessId: string, couponId: string): Promise<{ success: boolean; error?: string }> {
     try {
        const couponRef = adminDb.collection('businesses').doc(businessId).collection('coupons').doc(couponId);
        await couponRef.delete();
        
        revalidatePath(`/dashboard/mis-negocios/${businessId}`);
        revalidatePath(`/directorio/${businessId}`);
        revalidatePath('/comunidad/cupones');

        return { success: true };
    } catch(error: any) {
        console.error('Error deleting coupon:', error);
        return { success: false, error: `No se pudo eliminar el cupón: ${error.message}` };
    }
}
