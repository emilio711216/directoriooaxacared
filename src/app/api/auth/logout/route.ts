// /api/auth/logout/route.ts
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST() {
  cookies().set('__session', '', {
    httpOnly: true, 
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/', 
    maxAge: 0,
  });

  return NextResponse.json({ ok: true });
}
