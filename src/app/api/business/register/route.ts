
import { NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebase/admin';
import { businessRegistrationSchema, type BusinessFormData } from '@/schemas/businessRegistration.schema';
import { FieldValue } from 'firebase-admin/firestore';
import { toSlug } from '@/utils/slug';

// Helper to verify auth token
async function requireAuth(authorization?: string) {
  if (!authorization?.startsWith('Bearer ')) throw new Error('Token ausente');
  const idToken = authorization.slice(7);
  const decoded = await adminAuth.verifyIdToken(idToken);
  return decoded; // { uid, ...customClaims }
}


export async function POST(req: Request) {
    let decodedToken;
    try {
        decodedToken = await requireAuth(req.headers.get('authorization') || undefined);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 401 });
    }

    try {
        const body = await req.json();
        const parsedData = businessRegistrationSchema.parse(body);

        const businessData: any = {
            ...parsedData,
            ownerId: decodedToken.uid,
            createdBy: decodedToken.uid,
            owners: [decodedToken.uid],
            status: 'pending_review',
            slug: toSlug(parsedData.name), // Provisional slug
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
        };

        // TODO: Handle unique slug generation in a transaction

        const businessRef = await adminDb.collection('businesses').add(businessData);

        return NextResponse.json({ success: true, id: businessRef.id, slug: businessData.slug });

    } catch (error: any) {
        console.error("Error creating business:", error);
        if (error.name === 'ZodError') {
             return NextResponse.json({ error: 'Datos inválidos.', details: error.errors }, { status: 400 });
        }
        return NextResponse.json({ error: 'Ocurrió un error en el servidor.' }, { status: 500 });
    }
}
