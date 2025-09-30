
// /app/api/auth/logout/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase/admin';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    // Opcional: si desde el cliente nos mandas el uid, podemos revocar
    const { uid } = await req.json().catch(() => ({}));

    if (uid) {
      await adminAuth.revokeRefreshTokens(uid);
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set({
      name: '__session',
      value: '',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
    return res;
  } catch (err: any) {
    console.error('[API_LOGOUT] Error:', err);
    return NextResponse.json({ error: err.message || 'No se pudo cerrar sesión' }, { status: 500 });
  }
}
