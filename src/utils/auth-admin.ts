import 'server-only';
import { adminDb, adminAuth } from '@/lib/firebase/admin';
import { requireAuth as requireAuthFromHeaders } from '@/lib/firebase/server-auth';
import { NextRequest } from 'next/server';
import { headers } from 'next/headers';

/**
 * Verifica la autenticación y autorización de un administrador.
 * Primero intenta con la cabecera 'Authorization' (Bearer token).
 * Si falla, recurre a la cookie '__session'.
 */
export async function requireAdmin() {
  const authorization = headers().get('authorization');
  let decodedToken;

  if (authorization?.startsWith('Bearer ')) {
    const idToken = authorization.split('Bearer ')[1];
    try {
      decodedToken = await adminAuth.verifyIdToken(idToken);
    } catch (error) {
      console.error("Error verifying ID token:", error);
      throw new Error('Unauthorized: invalid ID token');
    }
  } else {
    try {
      decodedToken = await requireAuthFromHeaders(); // Esto verifica la cookie
    } catch (error) {
       // Lanza el error original de la cookie si el token tampoco está
      throw new Error((error as Error).message || 'Unauthorized: no session');
    }
  }
  
  const uid = decodedToken.uid;

  try {
    const userDoc = await adminDb.collection('users').doc(uid).get();
    
    if (!userDoc.exists) {
        throw new Error(`Unauthorized: User profile not found for UID: ${uid}`);
    }
    
    const roles = userDoc.data()?.roles || [];
    
    if (!roles.includes('admin')) {
      const rolesString = JSON.stringify(roles);
      throw new Error(`Insufficient permissions. Verified UID: ${uid}, Roles found: ${rolesString}`);
    }
    
    return decodedToken;

  } catch (error: any) {
    console.error("Error in requireAdmin function:", error.message);
    throw new Error(error.message || 'Unknown error during admin verification.');
  }
}
