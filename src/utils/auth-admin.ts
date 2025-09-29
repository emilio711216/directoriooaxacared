
// src/utils/auth-admin.ts
import { getAuth } from 'firebase-admin/auth';
import { adminDb } from '@/lib/firebase/admin';

/**
 * Verifica el token de ID de Firebase y comprueba si el usuario tiene el rol de 'admin'.
 * Esta función está diseñada para proteger los endpoints de la API.
 * @param authorizationHeader - El encabezado 'Authorization' de la solicitud (ej. "Bearer <token>").
 * @returns El token decodificado del usuario si es un administrador.
 * @throws Un error si el usuario no está autorizado o no es administrador.
 */
export async function requireAdmin(authorizationHeader?: string) {
  if (!authorizationHeader?.startsWith('Bearer ')) {
    throw new Error('No autorizado: Token no proporcionado.');
  }
  const idToken = authorizationHeader.substring(7);

  try {
    // 1. Verificar el token de ID con el SDK de Admin
    const decodedToken = await getAuth().verifyIdToken(idToken);
    
    // 2. Obtener los roles desde Firestore
    const userDoc = await adminDb.collection('users').doc(decodedToken.uid).get();
    
    if (!userDoc.exists) {
        throw new Error('No autorizado: Perfil de usuario no encontrado.');
    }
    
    const roles = userDoc.data()?.roles || [];
    
    // 3. Comprobar si el rol 'admin' está presente
    if (!roles.includes('admin')) {
      throw new Error('No autorizado: Permisos de administrador requeridos.');
    }
    
    return decodedToken;

  } catch (error: any) {
    // Captura errores de token inválido, expirado, etc.
    console.error("Error en la verificación de administrador:", error.code, error.message);
    throw new Error('No autorizado: Token inválido o expirado.');
  }
}
