// src/lib/firebase/server-auth.ts
import 'server-only';
import { cookies } from 'next/headers';
import { adminAuth } from '@/lib/firebase/admin';
import { DecodedIdToken } from 'firebase-admin/auth';

export async function requireAuth(checkRevoked = true): Promise<DecodedIdToken> {
  const cookie = cookies().get('__session')?.value;
  if (!cookie) throw new Error('Unauthorized: no session');

  try {
    const decodedToken = await adminAuth.verifySessionCookie(cookie, checkRevoked);
    return decodedToken;
  } catch (error) {
    throw new Error('Unauthorized: invalid/expired');
  }
}
