'use server';

/**
 * @fileOverview Manages review tags for businesses.
 *
 * - getReviewTagCounts: Retrieves the counts of each review tag for a given business.
 * - addReviewTag: Adds or removes a review tag for a user on a specific business.
 */

import { db } from '@/lib/firebase';
import {
  collection,
  getDocs,
  query,
  doc,
  deleteDoc,
  setDoc,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore';
import type { AddReviewTagInput, AddReviewTagOutput, ReviewTagCountInput, ReviewTagCountOutput } from '@/schemas/review-tags.schema';


/**
 * Retrieves the count of each review tag for a business.
 * @param input - The business ID.
 * @returns A record of tag IDs and their counts.
 */
export async function getReviewTagCounts(
  input: ReviewTagCountInput
): Promise<ReviewTagCountOutput> {
  if (!input.businessId) {
    return {};
  }
  const tagsCollection = collection(db, 'businesses', input.businessId, 'reviewTags');
  const snapshot = await getDocs(tagsCollection);

  const counts: Record<string, number> = {};
  snapshot.forEach((doc) => {
    const data = doc.data();
    if (data.tagId) {
      counts[data.tagId] = (counts[data.tagId] || 0) + 1;
    }
  });

  return counts;
}

/**
 * Adds or removes a review tag for a user.
 * If the user has already tagged with this tag, it removes it. Otherwise, it adds it.
 * @param input - The business ID, tag ID, and user ID.
 * @returns An object indicating success and the action performed.
 */
export async function addReviewTag(
  input: AddReviewTagInput
): Promise<AddReviewTagOutput> {
  const { businessId, tagId, userId } = input;

  if (!businessId || !tagId || !userId) {
    throw new Error('businessId, tagId, and userId are required.');
  }

  // Server-side check to prevent owner from voting on their own business
  const businessRef = doc(db, 'businesses', businessId);
  const businessSnap = await getDoc(businessRef);
  if (businessSnap.exists() && businessSnap.data().ownerId === userId) {
      throw new Error('Owners cannot vote on their own business.');
  }

  const docId = `${userId}_${tagId}`;
  const tagRef = doc(db, 'businesses', businessId, 'reviewTags', docId);

  try {
    const docSnap = await getDoc(tagRef);
    if (docSnap.exists()) {
      // Tag exists, so we remove it (toggle off)
      await deleteDoc(tagRef);
      return { success: true, action: 'removed' };
    } else {
      // Tag doesn't exist, so we add it (toggle on)
      await setDoc(tagRef, {
        userId,
        tagId,
        createdAt: serverTimestamp(),
      });
      return { success: true, action: 'added' };
    }
  } catch (error) {
    console.error('Error managing review tag:', error);
    throw new Error('Failed to update review tag.');
  }
}
