// /app/api/auth/session/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase/admin';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { idToken } = await req.json();
    if (!idToken) {
      return NextResponse.json({ error: 'Falta idToken' }, { status: 400 });
    }

    // Duración de 5 días
    const expiresInMs = 5 * 24 * 60 * 60 * 1000;
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn: expiresInMs });

    const res = NextResponse.json({ ok: true });
    res.cookies.set({
      name: '__session',
      value: sessionCookie,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', // suficiente para cookies de sesión same-origin
      path: '/',
      maxAge: Math.floor(expiresInMs / 1000),
    });

    return res;
  } catch (err: any) {
    console.error('[API_SESSION_CREATE] Error:', err);
    return NextResponse.json({ error: err.message || 'No se pudo crear la sesión' }, { status: 401 });
  }
}
