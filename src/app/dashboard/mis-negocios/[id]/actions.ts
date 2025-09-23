
'use server';

import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export type Status = 'active' | 'suspended' | 'draft';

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
      const eventRef = doc(db, `businesses/${businessId}/events/${eventId}`);
      await updateDoc(eventRef, {
        status: newStatus,
      });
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
      const eventRef = doc(db, `businesses/${businessId}/events/${eventId}`);
      await deleteDoc(eventRef);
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
      const couponRef = doc(db, `businesses/${businessId}/coupons/${couponId}`);
      await updateDoc(couponRef, {
        status: newStatus,
      });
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
      const couponRef = doc(db, `businesses/${businessId}/coupons/${couponId}`);
      await deleteDoc(couponRef);
      return { success: true };
  } catch(error: any) {
      console.error('Error deleting coupon:', error);
      return { success: false, error: error.message };
  }
}
