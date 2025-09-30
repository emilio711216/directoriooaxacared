// /api/auth/session/route.ts
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase/admin';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const { idToken } = await req.json();
  if (!idToken) return NextResponse.json({error:'Missing token'}, {status:400});

  const expiresIn = 1000 * 60 * 60 * 24 * 5; // 5 días
  const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

  // Determinamos si el entorno es de producción para el atributo 'secure'
  const isProd = process.env.NODE_ENV === 'production';

  cookies().set('__session', sessionCookie, {
    httpOnly: true, 
    // Cambiamos a 'lax' porque 'none' no es fiable en desarrollo sin HTTPS.
    // 'lax' es el mejor equilibrio entre seguridad y funcionalidad para este caso.
    sameSite: 'lax', 
    secure: isProd, // ¡CLAVE! Solo seguro en producción.
    path: '/', 
    maxAge: expiresIn / 1000, 
  });

  return NextResponse.json({ ok: true });
}
