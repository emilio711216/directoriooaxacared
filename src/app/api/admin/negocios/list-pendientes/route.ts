
import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { requireAdmin } from '@/utils/auth-admin';

export async function GET(req: Request) {
  try {
    // Protección del endpoint
    await requireAdmin(req.headers.get('authorization') || undefined);

    const snap = await adminDb
      .collection('businesses')
      .where('status', 'in', ['pending_review', 'pending_payment'])
      .orderBy('createdAt', 'asc')
      .get();

    const rows = snap.docs.map(d => {
        const data = d.data();
        return {
            id: d.id,
            businessName: data.name, // Ajustado al nuevo schema
            planId: data.planId,
            status: data.status,
            createdAt: data.createdAt?.toDate()?.toISOString(), // Serializar timestamp
            paymentFolio: data.paymentFolio || null,
        }
    });

    return NextResponse.json({ rows });
  } catch (e: any) {
    if (e.message.includes('No autorizado')) {
        return NextResponse.json({ error: e.message }, { status: 401 });
    }
    console.error('[API_ADMIN_LIST_PENDIENTES]', e);
    return NextResponse.json({ error: e.message || 'Server error' }, { status: 500 });
  }
}
