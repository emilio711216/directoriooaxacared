// /src/utils/with-roles.ts
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import type { DecodedIdToken } from 'firebase-admin/auth';

interface AuthContext {
    uid: string;
    roles: string[];
    token: DecodedIdToken;
}

type Handler = (req: NextRequest, ctx: { params: any }, auth: AuthContext) => Promise<Response | NextResponse>;

// Esta función es el nuevo "corazón" de la autenticación de servidor.
// Reemplaza al antiguo `requireAuth`.
async function verifySession(req: NextRequest): Promise<DecodedIdToken> {
  const cookieValue = req.cookies.get('__session')?.value;
  if (!cookieValue) {
    throw new Error('Unauthorized: no session cookie found.');
  }

  try {
    // Usamos checkRevoked: true para mayor seguridad
    const decodedToken = await adminAuth.verifySessionCookie(cookieValue, true);
    return decodedToken;
  } catch (error) {
    console.error('Error verifying session cookie:', error);
    throw new Error('Unauthorized: invalid or expired session cookie.');
  }
}

async function getRoles(uid: string): Promise<string[]> {
  try {
      const snap = await adminDb.collection('users').doc(uid).get();
      const roles = (snap.exists ? snap.data()?.roles : []) || [];
      return roles;
  } catch (error) {
      console.error(`Error fetching roles for UID ${uid}:`, error);
      return []; // Devuelve un array vacío en caso de error para no fallar.
  }
}

export function withAuth(handler: Handler) {
  return async (req: NextRequest, ctx: { params: any }) => {
    try {
      const token = await verifySession(req);
      const roles = await getRoles(token.uid);
      return handler(req, ctx, { uid: token.uid, roles, token });
    } catch (e: any) {
      console.error(`[withAuth Guard Error]: ${e.message}`);
      return NextResponse.json({ error: e.message || 'Unauthorized' }, { status: 401 });
    }
  };
}

export function withRole(requiredRole: string, handler: Handler) {
  return withAuth(async (req, ctx, auth) => {
    if (!auth.roles.includes(requiredRole)) {
      console.warn(`[withRole Guard]: User ${auth.uid} with roles [${auth.roles.join(', ')}] attempted to access an admin-only route.`);
      return NextResponse.json({ error: 'Permisos insuficientes' }, { status: 403 }); // 403 Forbidden es más apropiado
    }
    return handler(req, ctx, auth);
  });
}
