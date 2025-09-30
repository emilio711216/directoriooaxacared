
import { NextResponse, NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { withRole } from '@/utils/with-roles';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = withRole('admin', async (_req: NextRequest) => {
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
});
