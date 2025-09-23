'use server';

import { revalidatePath } from 'next/cache';
import { adminDb } from '@/lib/firebase/admin';

type Status = 'active' | 'suspended' | 'draft';

export async function toggleEventStatusAction(
  businessId: string,
  eventId: string,
  currentStatus: Status,
): Promise<{ success: boolean; newStatus?: Status; error?: string }> {
  if (currentStatus === 'draft') {
    return { success: false, error: 'No se puede cambiar el estado de un borrador.' };
  }
  const newStatus: Status = currentStatus === 'active' ? 'suspended' : 'active';

  try {
      await adminDb.doc(`businesses/${businessId}/events/${eventId}`).update({
        status: newStatus,
        updatedAt: new Date(),
      });

      revalidatePath(`/dashboard/mis-negocios/${businessId}`);
      return { success: true, newStatus };
  } catch (error: any) {
      console.error('Error toggling event status:', error);
      return { success: false, error: error.message };
  }
}

export async function deleteEventAction(
  businessId: string,
  eventId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
      await adminDb.doc(`businesses/${businessId}/events/${eventId}`).delete();
      revalidatePath(`/dashboard/mis-negocios/${businessId}`);
      return { success: true };
  } catch (error: any) {
      console.error('Error deleting event:', error);
      return { success: false, error: error.message };
  }
}

export async function toggleCouponStatusAction(
  businessId: string,
  couponId: string,
  currentStatus: Status,
): Promise<{ success: boolean; newStatus?: Status; error?: string }> {
  if (currentStatus === 'draft') {
    return { success: false, error: 'No se puede cambiar el estado de un borrador.' };
  }
  const newStatus: Status = currentStatus === 'active' ? 'suspended' : 'active';

  try {
      await adminDb.doc(`businesses/${businessId}/coupons/${couponId}`).update({
        status: newStatus,
        updatedAt: new Date(),
      });

      revalidatePath(`/dashboard/mis-negocios/${businessId}`);
      return { success: true, newStatus };
  } catch(error: any) {
      console.error('Error toggling coupon status:', error);
      return { success: false, error: error.message };
  }
}

export async function deleteCouponAction(
  businessId: string,
  couponId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
      await adminDb.doc(`businesses/${businessId}/coupons/${couponId}`).delete();
      revalidatePath(`/dashboard/mis-negocios/${businessId}`);
      return { success: true };
  } catch(error: any) {
      console.error('Error deleting coupon:', error);
      return { success: false, error: error.message };
  }
}
