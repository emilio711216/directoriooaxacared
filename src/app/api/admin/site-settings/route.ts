// /src/app/api/admin/site-settings/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminDb } from '@/lib/firebase/admin'; 
import { requireAdmin } from '@/utils/auth-admin';

// Forzar la ejecución en Node.js para que el Admin SDK y las cookies funcionen
export const runtime = 'nodejs';

const heroImageSchema = z.object({
  url: z.string().url(),
  alt: z.string().min(1),
  link: z.string().url().optional().or(z.literal('')),
});

const siteSettingsSchema = z.object({
  logoUrl: z.string().url('La URL del logo no es válida.').optional().or(z.literal('')),
  heroImages: z.array(heroImageSchema),
});

const SETTINGS_DOC_PATH = 'siteConfiguration/main';

export async function GET() {
  try {
    await requireAdmin();
    
    const docRef = adminDb.doc(SETTINGS_DOC_PATH);
    const docSnap = await docRef.get();

    if (docSnap.exists) {
      return NextResponse.json(docSnap.data());
    } else {
      return NextResponse.json({ logoUrl: '', heroImages: [] });
    }
  } catch (err: any) {
    // Si requireAdmin falla, lanzará un error que capturamos aquí
    return NextResponse.json({ error: err.message }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    
    const body = await req.json();
    const settings = siteSettingsSchema.parse(body);

    const docRef = adminDb.doc(SETTINGS_DOC_PATH);
    await docRef.set(settings, { merge: true });

    return NextResponse.json({ success: true });

  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues.map(i => i.message).join(', ') }, { status: 400 });
    }
    // Si requireAdmin falla o hay otro error, devolvemos 401 por seguridad
    return NextResponse.json({ error: err.message }, { status: 401 });
  }
}
