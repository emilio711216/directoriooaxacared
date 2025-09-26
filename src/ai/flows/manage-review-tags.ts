'use server';

/**
 * Server flow para Opiniones:
 * - addReviewTag: crea el voto del usuario (doc id = uid) y agrega +1 al agregado del negocio.
 * - getReviewTagCounts: lee los conteos agregados desde el doc del negocio (campo reviewTagCounts).
 *
 * Requiere Admin SDK (adminDb) para bypass de reglas y actualización atómica.
 */

import { adminDb } from '@/lib/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';

type AddReviewTagInput = { businessId: string; tagId: string; userId: string; }
type AddReviewTagOutput = { success: boolean; action: 'added' }
type ReviewTagCountInput = { businessId: string }
type ReviewTagCountOutput = Record<string, number>

export async function addReviewTag(
  input: AddReviewTagInput
): Promise<AddReviewTagOutput> {
  const { businessId, tagId, userId } = input;
  if (!businessId || !tagId || !userId) {
    throw new Error('businessId, tagId y userId son obligatorios.');
  }

  const businessRef = adminDb.collection('businesses').doc(businessId);
  const voteRef = businessRef.collection('reviewTags').doc(userId);

  await adminDb.runTransaction(async (tx) => {
    const [bizSnap, voteSnap] = await Promise.all([tx.get(businessRef), tx.get(voteRef)]);

    if (!bizSnap.exists) {
      throw new Error('El negocio no existe.');
    }

    const ownerId = bizSnap.get('ownerId');
    const createdBy = bizSnap.get('createdBy');
    const owners = bizSnap.get('owners') || [];
    
    if ((ownerId && ownerId === userId) || (createdBy && createdBy === userId) || owners.includes(userId)) {
      throw new Error('El propietario no puede votar su propio negocio.');
    }

    if (voteSnap.exists) {
      throw new Error('Ya has votado por este negocio.');
    }

    // Crea el voto (create-only)
    tx.set(voteRef, {
      userId,
      tagId,
      createdAt: FieldValue.serverTimestamp(),
    });

    // Actualiza el agregado en el doc del negocio
    tx.set(
      businessRef,
      { reviewTagCounts: { [tagId]: FieldValue.increment(1) } },
      { merge: true }
    );
  });

  return { success: true, action: 'added' };
}

export async function getReviewTagCounts(
  input: ReviewTagCountInput
): Promise<ReviewTagCountOutput> {
  const { businessId } = input;
  if (!businessId) return {};

  const bizSnap = await adminDb.collection('businesses').doc(businessId).get();
  if (!bizSnap.exists) return {};

  const counts = (bizSnap.get('reviewTagCounts') || {}) as Record<string, number>;
  return counts;
}
