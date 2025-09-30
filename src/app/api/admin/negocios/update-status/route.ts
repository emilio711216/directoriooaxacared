
import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import { adminDb } from '@/lib/firebase/admin'; 
import { PLANES } from '@/config/plans';
import type { PlanId } from '@/config/plans';
import { requireAdmin } from '@/utils/auth-admin';

// Forzar la ejecución en Node.js
export const runtime = 'nodejs';

const BodySchema = z.object({
  businessId: z.string().min(1),
  status: z.enum(['active', 'rejected', 'pending_payment']),
});

export async function POST(req: NextRequest) {
  try {
    // 1. Proteger el endpoint y obtener el UID del admin
    const decodedToken = await requireAdmin(req);
    
    // 2. Parsear el cuerpo del request
    const body = await req.json();
    const { businessId, status } = BodySchema.parse(body);

    // 3. Ejecutar la lógica de negocio en una transacción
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
              approvedBy: decodedToken.uid,
          };
          update.visibility = {
            startAt: new Date(),
          }
      }
      
      tx.update(ref, update);
    });

    return NextResponse.json({ success: true, newStatus: status });

  } catch (err: any) {
    console.error('[API_ADMIN_UPDATE_STATUS] Error:', err);
    if (err instanceof z.ZodError) {
      const errorMessage = err.issues.map(i => i.message).join(', ');
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }
    // Devolver 401 si requireAdmin falla
    return NextResponse.json({ error: err.message || 'Error inesperado.' }, { status: 401 });
  }
}
