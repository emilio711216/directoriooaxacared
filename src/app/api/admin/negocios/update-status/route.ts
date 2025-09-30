
import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import { adminDb } from '@/lib/firebase/admin'; 
import { PLANES } from '@/config/plans';
import type { PlanId } from '@/config/plans';
import { withRole } from '@/utils/with-roles';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BodySchema = z.object({
  businessId: z.string().min(1),
  status: z.enum(['active', 'rejected', 'pending_payment']),
});

export const POST = withRole('admin', async (req: NextRequest, _ctx, auth) => {
  try {
    const body = await req.json();
    const { businessId, status } = BodySchema.parse(body);

    await adminDb.runTransaction(async (tx) => {
      const ref = adminDb.collection('businesses').doc(businessId);
      const snap = await tx.get(ref);
      if (!snap.exists) throw new Error('Negocio no encontrado');
      const data = snap.data()!;

      const from = data.status as string;
      const allowedTransitions = new Set([
        'pending_review->rejected',
        'pending_review->pending_payment',
        'pending_review->active',
        'pending_payment->active',
        'pending_payment->rejected'
      ]);

      if (!allowedTransitions.has(`${from}->${status}`)) {
        throw new Error(`Transición de estado inválida de '${from}' a '${status}'.`);
      }

      const update: any = { status };

      if (status === 'pending_payment') {
        const planId = data.planId as PlanId | undefined;
        const plan = planId ? PLANES[planId] : null;
        if (plan && plan.precioMensual > 0) {
          update.paymentFolio = data.paymentFolio ?? `OAX-RED-${businessId.substring(0,6).toUpperCase()}`;
        }
      }

      if (status === 'active' && from.startsWith('pending')) {
          update.moderation = {
              approvedAt: new Date(),
              approvedBy: auth.uid,
          };
          update.visibility = {
            startAt: new Date(),
          }
      }
      
      tx.update(ref, update);
    });

    return NextResponse.json({ success: true, newStatus: status });

  } catch (err: any) {
    if (err instanceof z.ZodError) {
      const errorMessage = err.issues.map(i => i.message).join(', ');
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }
    console.error('[API_ADMIN_UPDATE_STATUS] Error:', err);
    return NextResponse.json({ error: err.message || 'Error inesperado.' }, { status: 500 });
  }
});
