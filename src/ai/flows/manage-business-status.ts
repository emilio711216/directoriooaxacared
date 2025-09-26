
'use server';

/**
 * @fileOverview Manages the status of a business (approve, reject, etc.).
 *
 * - updateBusinessStatus: A function to update the status of a business document.
 * - UpdateBusinessStatusInput: The input type for the updateBusinessStatus function.
 * - UpdateBusinessStatusOutput: The return type for the updateBusinessStatus function.
 */

import { adminDb } from '@/lib/firebase/admin';
import { z } from 'zod';
import { PLANES } from '@/config/plans';

const UpdateBusinessStatusInputSchema = z.object({
  businessId: z.string().describe('The ID of the business to update.'),
  status: z.enum(['active', 'rejected', 'paused', 'pending_payment']).describe('The new status for the business.'),
});
export type UpdateBusinessStatusInput = z.infer<typeof UpdateBusinessStatusInputSchema>;

const UpdateBusinessStatusOutputSchema = z.object({
  success: z.boolean(),
  businessId: z.string(),
  newStatus: z.string(),
});
export type UpdateBusinessStatusOutput = z.infer<typeof UpdateBusinessStatusOutputSchema>;

/**
 * Updates the status of a business document in Firestore.
 * This function requires admin privileges to bypass security rules.
 * @param input - The business ID and the new status.
 * @returns An object indicating success, the business ID, and the new status.
 */
export async function updateBusinessStatus(
  input: UpdateBusinessStatusInput
): Promise<UpdateBusinessStatusOutput> {
  const { businessId, status } = UpdateBusinessStatusInputSchema.parse(input);

  if (!businessId || !status) {
    throw new Error('businessId and status are required.');
  }

  const businessRef = adminDb.collection('businesses').doc(businessId);

  try {
    const dataToUpdate: { status: string; paymentFolio?: string } = {
      status: status,
    };
    
    // Si el negocio se aprueba y es de pago, se genera un folio.
    if (status === 'pending_payment') {
        const businessSnap = await businessRef.get();
        if (businessSnap.exists) {
            const businessData = businessSnap.data();
            const plan = businessData ? PLANES[businessData.planId] : null;
            if (plan && plan.precioMensual > 0) {
                 dataToUpdate.paymentFolio = `OAX-RED-${businessId.substring(0, 6).toUpperCase()}`;
            }
        }
    }
    
    await businessRef.update(dataToUpdate);

    return {
      success: true,
      businessId: businessId,
      newStatus: status,
    };
  } catch (error) {
    console.error('Error updating business status:', error);
    throw new Error('Failed to update business status.');
  }
}
