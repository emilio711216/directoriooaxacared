import 'server-only';
import { cookies } from 'next/headers';
import { adminAuth } from '@/lib/firebase/admin';
import { DecodedIdToken } from 'firebase-admin/auth';
import { NextRequest } from 'next/server';

// La función ahora acepta opcionalmente un objeto NextRequest
export async function requireAuth(req?: NextRequest, checkRevoked = true): Promise<DecodedIdToken> {
  
  // Determina cómo obtener la cookie. Si hay una petición (req), úsala. Si no, usa el método estándar de Next.js.
  const cookieValue = req ? req.cookies.get('__session')?.value : cookies().get('__session')?.value;

  if (!cookieValue) {
    throw new Error('Unauthorized: no session');
  }

  try {
    const decodedToken = await adminAuth.verifySessionCookie(cookieValue, checkRevoked);
    return decodedToken;
  } catch (error) {
    throw new Error('Unauthorized: invalid/expired');
  }
}
