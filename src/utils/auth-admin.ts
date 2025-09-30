import 'server-only';
import { adminDb } from '@/lib/firebase/admin';
import { requireAuth } from '@/lib/firebase/server-auth';
import { NextRequest } from 'next/server';

/**
 * Verifica la cookie de sesión del usuario y comprueba si tiene el rol de 'admin'.
 * Ahora pasa el objeto de la petición para una correcta lectura de la cookie.
 */
export async function requireAdmin(req?: NextRequest) { // Acepta la petición opcional
  // 1. Verificar la cookie de sesión, pasando la petición.
  const decodedToken = await requireAuth(req);
  const uid = decodedToken.uid;

  try {
    // 2. Obtener los roles desde Firestore.
    const userDoc = await adminDb.collection('users').doc(uid).get();
    
    if (!userDoc.exists) {
        throw new Error(`No autorizado: Perfil de usuario no encontrado para el UID: ${uid}`);
    }
    
    const roles = userDoc.data()?.roles || [];
    
    // 3. Comprobar si el rol 'admin' está presente.
    if (!roles.includes('admin')) {
      const rolesString = JSON.stringify(roles);
      throw new Error(`Permisos insuficientes. UID verificado: ${uid}, Roles encontrados: ${rolesString}`);
    }
    
    return decodedToken;

  } catch (error: any) {
    console.error("Error en la función requireAdmin:", error.message);
    throw new Error(error.message || 'Error desconocido en la verificación de administrador.');
  }
}
