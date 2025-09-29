
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminDb } from '@/lib/firebase/admin'; 
import { PLANES } from '@/config/plans';
import type { PlanId } from '@/config/plans';

// Nota: Este ejemplo NO incluye autenticación/autorización.
// En un entorno real, DEBES proteger este endpoint.

const BodySchema = z.object({
  businessId: z.string().min(1),
  // Se añade 'pending_payment' a los estados válidos que puede recibir el API
  status: z.enum(['active', 'rejected', 'pending_payment']),
});

export async function POST(req: Request) {
  try {
    // --- ¡¡¡IMPORTANTE!!! ---
    // Aquí iría tu lógica de autenticación para verificar que el usuario es admin.
    // const session = await getServerSession(auth);
    // if (!session?.user || !session.user.roles?.includes('admin')) {
    //   return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    // }
    // const adminUserId = session.user.id;
    
    const body = await req.json();
    const { businessId, status } = BodySchema.parse(body);

    const businessRef = adminDb.collection('businesses').doc(businessId);
    
    const dataToUpdate: { status: string; paymentFolio?: string } = {
        status: status,
    };

    // Si el negocio se aprueba y es de pago, se genera un folio.
    if (status === 'pending_payment') {
        const businessSnap = await businessRef.get();
        if (businessSnap.exists) {
            const businessData = businessSnap.data();
            const planId = businessData?.planId as PlanId | undefined;
            const plan = planId ? PLANES[planId] : null;

            if (plan && plan.precioMensual > 0) {
                 dataToUpdate.paymentFolio = `OAX-RED-${businessId.substring(0, 6).toUpperCase()}`;
            }
        }
    }
    
    await businessRef.update(dataToUpdate);

    return NextResponse.json({ success: true, newStatus: status });

  } catch (err: any) {
    console.error('[API_ADMIN_UPDATE_STATUS] Error:', err);
    let errorMessage = 'Error inesperado en el servidor.';
    if (err instanceof z.ZodError) {
      errorMessage = err.issues.map(i => i.message).join(', ');
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }
    if (err.message) {
      errorMessage = err.message;
    }
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
