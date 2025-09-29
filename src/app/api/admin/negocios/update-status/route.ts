
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminDb } from '@/lib/firebase-admin'; 

// Nota: Este ejemplo NO incluye autenticación/autorización.
// En un entorno real, DEBES proteger este endpoint.

const BodySchema = z.object({
  businessId: z.string().min(1),
  // Se añade 'pending_payment' a los estados válidos que puede recibir el API
  status: z.enum(['active', 'rejected', 'pending_payment']),
  reason: z.string().optional(),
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
    const { businessId, status, reason } = BodySchema.parse(body);

    const db = adminDb;
    const ref = db.collection('businesses').doc(businessId);

    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ error: 'Negocio no existe' }, { status: 404 });
    }

    const now = new Date();
    await ref.update({
      status,
      review: {
        //decidedBy: adminUserId, // Descomentar cuando tengas la sesión del admin
        decidedAt: now.toISOString(),
        reason: reason ?? null,
      },
      updatedAt: now,
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('[API_ADMIN_UPDATE_STATUS] Error:', err);
    const msg = err.message || 'Error inesperado en el servidor.';
    if (err.issues) {
        return NextResponse.json({ error: err.issues }, { status: 400 });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
