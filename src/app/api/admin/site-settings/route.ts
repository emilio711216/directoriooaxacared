import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { adminDb } from '@/lib/firebase/admin'; 
import { requireAdmin } from '@/utils/auth-admin';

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

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) { // Recibe NextRequest
  try {
    await requireAdmin(req); // Pasa la petición a requireAdmin
    
    const docRef = adminDb.doc(SETTINGS_DOC_PATH);
    const docSnap = await docRef.get();

    if (docSnap.exists) {
      return NextResponse.json(docSnap.data());
    } else {
      return NextResponse.json({ logoUrl: '', heroImages: [] });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: err.message.includes('No autorizado') || err.message.includes('no session') ? 401 : 500 });
  }
}

export async function POST(req: NextRequest) { // Recibe NextRequest
  try {
    await requireAdmin(req); // Pasa la petición a requireAdmin
    
    const body = await req.json();
    const settings = siteSettingsSchema.parse(body);

    const docRef = adminDb.doc(SETTINGS_DOC_PATH);
    await docRef.set(settings, { merge: true });

    return NextResponse.json({ success: true });

  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues.map(i => i.message).join(', ') }, { status: 400 });
    }
    return NextResponse.json({ error: err.message }, { status: err.message.includes('No autorizado') || err.message.includes('no session') || err.message.includes('Permisos insuficientes') ? 401 : 500 });
  }
}
