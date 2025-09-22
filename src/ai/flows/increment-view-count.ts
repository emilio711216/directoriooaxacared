
'use server';

/**
 * @fileOverview Manages view counts for businesses.
 *
 * - incrementBusinessViewCount: Increments the view count for a given business.
 */

import { db } from '@/lib/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { z } from 'zod';

const IncrementViewCountInputSchema = z.object({
  businessId: z.string(),
});
export type IncrementViewCountInput = z.infer<typeof IncrementViewCountInputSchema>;

/**
 * Increments the view count of a business document in Firestore.
 * @param input - The business ID.
 * @returns An object indicating success.
 */
export async function incrementBusinessViewCount(
  input: IncrementViewCountInput
): Promise<{ success: boolean }> {
  const { businessId } = input;

  if (!businessId) {
    throw new Error('businessId is required.');
  }

  const businessRef = doc(db, 'businesses', businessId);

  try {
    await updateDoc(businessRef, {
      viewCount: increment(1),
    });
    return { success: true };
  } catch (error) {
    console.error('Error incrementing view count:', error);
    // We don't throw an error to the client, as this is a background task.
    // Failing silently is acceptable here.
    return { success: false };
  }
}
