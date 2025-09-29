
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminDb } from '@/lib/firebase/admin'; 
import { requireAdmin } from '@/utils/auth-admin';

const heroImageSchema = z.object({
  url: z.string().url(),
  alt: z.string().min(1),
  link: z.string().url().optional().or(z.literal('')),
});

const siteSettingsSchema = z.object({
  logoUrl: z.string().url().optional().or(z.literal('')),
  heroImages: z.array(heroImageSchema).min(1),
});

const SETTINGS_DOC_PATH = 'siteConfiguration/main';

export async function GET(req: Request) {
  try {
    await requireAdmin(req.headers.get('authorization') || undefined);
    
    const docRef = adminDb.doc(SETTINGS_DOC_PATH);
    const docSnap = await docRef.get();

    if (docSnap.exists) {
      return NextResponse.json(docSnap.data());
    } else {
      // Devuelve valores por defecto si el documento no existe
      return NextResponse.json({
        logoUrl: '',
        heroImages: [{ url: '', alt: '', link: '' }],
      });
    }
  } catch (err: any) {
    if (err.message.includes('No autorizado')) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    console.error('[API_GET_SITE_SETTINGS] Error:', err);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin(req.headers.get('authorization') || undefined);
    
    const body = await req.json();
    const settings = siteSettingsSchema.parse(body);

    const docRef = adminDb.doc(SETTINGS_DOC_PATH);
    await docRef.set(settings, { merge: true });

    return NextResponse.json({ success: true });

  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues.map(i => i.message).join(', ') }, { status: 400 });
    }
    if (err.message.includes('No autorizado')) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    console.error('[API_POST_SITE_SETTINGS] Error:', err);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
