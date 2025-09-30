
// /src/utils/with-roles.ts
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/firebase/server-auth';
import { adminDb } from '@/lib/firebase/admin';
import type { DecodedIdToken } from 'firebase-admin/auth';

interface AuthContext {
    uid: string;
    roles: string[];
    token: DecodedIdToken;
}

type Handler = (req: NextRequest, ctx: { params: any }, auth: AuthContext) => Promise<Response | NextResponse>;

async function getRoles(uid: string): Promise<string[]> {
  const snap = await adminDb.collection('users').doc(uid).get();
  const roles = (snap.exists ? snap.data()?.roles : []) || [];
  return roles;
}

export function withAuth(handler: Handler) {
  return async (req: NextRequest, ctx: { params: any }) => {
    try {
      const token = await requireAuth(req);
      const roles = await getRoles(token.uid);
      return handler(req, ctx, { uid: token.uid, roles, token });
    } catch (e: any) {
      console.error(`[withAuth Error]: ${e.message}`);
      return NextResponse.json({ error: e.message || 'Unauthorized' }, { status: 401 });
    }
  };
}

export function withRole(requiredRole: string, handler: Handler) {
  return withAuth(async (req, ctx, auth) => {
    if (!auth.roles.includes(requiredRole)) {
      return NextResponse.json({ error: 'Permisos insuficientes' }, { status: 403 }); // 403 Forbidden
    }
    return handler(req, ctx, auth);
  });
}
