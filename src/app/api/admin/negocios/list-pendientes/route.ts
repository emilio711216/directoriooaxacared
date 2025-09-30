
import { NextResponse, NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { requireAdmin } from '@/utils/auth-admin';

// Forzar la ejecución en Node.js para que el Admin SDK y las cookies funcionen
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic'; // Evitar caché en Vercel

export async function GET(req: NextRequest) {
  try {
    // 1. Proteger el endpoint
    await requireAdmin(req);

    // 2. Obtener los datos
    const snap = await adminDb
      .collection('businesses')
      .where('status', 'in', ['pending_review', 'pending_payment'])
      .orderBy('createdAt', 'asc')
      .get();

    const rows = snap.docs.map(d => {
        const data = d.data();
        return {
            id: d.id,
            businessName: data.name, 
            planId: data.planId,
            status: data.status,
            createdAt: data.createdAt?.toDate()?.toISOString(),
            paymentFolio: data.paymentFolio || null,
        }
    });

    return NextResponse.json({ rows });
  } catch (e: any) {
    console.error('[API_ADMIN_LIST_PENDIENTES]', e.message);
    return NextResponse.json({ error: e.message || 'Server error' }, { status: 401 });
  }
}
