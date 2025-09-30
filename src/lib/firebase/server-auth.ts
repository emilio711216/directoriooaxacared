
import 'server-only';
import { adminAuth } from '@/lib/firebase/admin';
import { NextRequest } from 'next/server';
import type { DecodedIdToken } from 'firebase-admin/auth';

export async function requireAuth(req: NextRequest, checkRevoked = true): Promise<DecodedIdToken> {
  const cookieValue = req.cookies.get('__session')?.value;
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
