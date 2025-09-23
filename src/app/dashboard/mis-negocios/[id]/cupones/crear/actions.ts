
'use server';

import { revalidatePath } from 'next/cache';
import { adminDb, AdminTimestamp } from '@/lib/firebase/admin';
import type { CouponFormData } from '@/schemas/coupon.schema';

type CreateCouponPayload = {
    businessId: string;
    userId: string;
    formData: CouponFormData;
}

export async function createCouponAction(payload: CreateCouponPayload): Promise<{ success: boolean; error?: string }> {
    try {
        const { businessId, userId, formData } = payload;
        
        // Basic security check
        const businessDoc = await adminDb.collection('businesses').doc(businessId).get();
        if (!businessDoc.exists || businessDoc.data()?.ownerId !== userId) {
            return { success: false, error: 'Permiso denegado.' };
        }

        const validUntilDate = new Date(formData.validUntil);

        const couponData = {
            businessId: businessId,
            businessName: businessDoc.data()?.businessName || '',
            createdBy: userId,
            createdAt: AdminTimestamp.now(),
            
            title: formData.title,
            description: formData.description,
            code: formData.code || null,
            validUntil: AdminTimestamp.fromDate(validUntilDate),

            discountType: formData.discountType,
            discountValue: formData.discountValue,
            
            isLimited: formData.isLimited,
            quantity: formData.isLimited ? formData.quantity : null,
            claimed: 0,
        };

        const couponRef = adminDb.collection('businesses').doc(businessId).collection('coupons');
        await couponRef.add(couponData);

        // Invalidate cache for relevant pages
        revalidatePath('/comunidad/cupones');
        revalidatePath(`/directorio/${businessId}`);
        revalidatePath(`/dashboard/mis-negocios/${businessId}`);

        return { success: true };
        
    } catch (error: any) {
        console.error('Error creating coupon:', error);
        return { success: false, error: 'No se pudo crear el cupón. ' + (error?.message || '') };
    }
}
