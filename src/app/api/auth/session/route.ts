// /api/auth/session/route.ts
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase/admin';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const { idToken } = await req.json();
  if (!idToken) return NextResponse.json({error:'Missing token'}, {status:400});

  const expiresIn = 1000 * 60 * 60 * 24 * 5; // 5 días en milisegundos
  const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

  cookies().set('__session', sessionCookie, {
    httpOnly: true, 
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/', 
    maxAge: expiresIn / 1000, // maxAge está en segundos
  });

  return NextResponse.json({ ok: true });
}
