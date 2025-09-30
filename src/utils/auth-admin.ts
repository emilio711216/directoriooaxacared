'use server';

import { adminDb, adminAuth } from '@/lib/firebase/admin';
import { cookies } from 'next/headers';
import type { DecodedIdToken } from 'firebase-admin/auth';

/**
 * Verifica la cookie de sesión del usuario y comprueba si tiene el rol de 'admin'.
 * Esta función está diseñada para proteger los endpoints de la API que requieren privilegios de administrador.
 * @returns El token decodificado del usuario si es un administrador.
 * @throws Un error si el usuario no está autenticado o no es administrador.
 */
export async function requireAdmin(checkRevoked = true): Promise<DecodedIdToken> {
  const cookie = cookies().get('__session')?.value;
  if (!cookie) throw new Error('No autorizado: No hay cookie de sesión.');

  try {
    const decodedToken = await adminAuth.verifySessionCookie(cookie, checkRevoked);
    
    // Si el token tiene un custom claim `admin`, es una forma rápida de verificar.
    if ((decodedToken as any).admin === true) {
      return decodedToken;
    }

    // Si no, verificamos el rol en la base de datos de Firestore.
    const userDoc = await adminDb.collection('users').doc(decodedToken.uid).get();
    
    if (!userDoc.exists) {
        throw new Error('No autorizado: Perfil de usuario no encontrado.');
    }
    
    const roles = userDoc.data()?.roles || [];
    
    if (!roles.includes('admin')) {
      throw new Error('No autorizado: Permisos de administrador requeridos.');
    }
    
    return decodedToken;

  } catch (error: any) {
    console.error("Error en la verificación de administrador:", error.message);
    // Para el cliente, un simple "No autorizado" es suficiente.
    throw new Error('No autorizado');
  }
}
