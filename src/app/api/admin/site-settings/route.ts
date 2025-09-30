
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { adminDb } from '@/lib/firebase/admin'; 
import { withRole } from '@/utils/with-roles';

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

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = withRole('admin', async (_req: NextRequest) => {
  const docRef = adminDb.doc(SETTINGS_DOC_PATH);
  const docSnap = await docRef.get();

  if (docSnap.exists) {
    return NextResponse.json(docSnap.data());
  } else {
    return NextResponse.json({ logoUrl: '', heroImages: [] });
  }
});

export const POST = withRole('admin', async (req: NextRequest) => {
  try {
    const body = await req.json();
    const settings = siteSettingsSchema.parse(body);

    const docRef = adminDb.doc(SETTINGS_DOC_PATH);
    await docRef.set(settings, { merge: true });

    return NextResponse.json({ success: true });

  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues.map(i => i.message).join(', ') }, { status: 400 });
    }
    console.error('[API_ADMIN_SITESETTINGS_POST] Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
});
