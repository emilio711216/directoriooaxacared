'use server';

/**
 * @fileOverview Manages review tags for businesses.
 *
 * - getReviewTagCounts: Retrieves the counts of each review tag for a given business.
 * - addReviewTag: Adds a review tag for a user on a specific business.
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
 * Adds a review tag for a user. This action is idempotent and create-only.
 * It sets a document with the user's UID as the ID, creating a single vote.
 * Firestore rules prevent overwriting and ensure a user can only vote once.
 * @param input - The business ID, tag ID, and user ID.
 * @returns An object indicating success.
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

  // The document ID is the user's UID to enforce one vote per user via Firestore rules.
  const tagRef = doc(db, 'businesses', businessId, 'reviewTags', userId);

  try {
    // We use setDoc without merge to attempt a "create-only" operation.
    // The firestore rule `!exists(path)` will enforce that this only succeeds once.
    await setDoc(tagRef, {
      userId,
      tagId,
      createdAt: serverTimestamp(),
    });
    return { success: true, action: 'added' };
  } catch (error: any) {
    // If the error is 'permission-denied', it's likely because the vote already exists.
    // We can treat this gracefully as a "no-op" on the client, but for now, we'll re-throw.
    console.error('Error adding review tag:', error);
    if (error.code === 'permission-denied') {
        throw new Error('Vote already exists or permission was denied.');
    }
    throw new Error('Failed to add review tag.');
  }
}
