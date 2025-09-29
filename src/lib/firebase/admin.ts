
// src/lib/firebase/admin.ts
import 'server-only';
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

function initAdminApp(): App {
  if (getApps().length) {
    return getApps()[0];
  }

  // Cargar credenciales desde variables de entorno
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  // Reemplaza los caracteres de escape `\n` por saltos de línea reales en la clave privada
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      'Faltan las credenciales de administrador de Firebase en las variables de entorno. ' +
      'Asegúrate de que FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, y FIREBASE_PRIVATE_KEY estén definidas.'
    );
  }

  try {
    return initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  } catch (error: any) {
    console.error('Error al inicializar Firebase Admin SDK con credenciales de entorno:', error);
    throw new Error('No se pudo inicializar el SDK de Administrador de Firebase. Revisa las credenciales.');
  }
}

const app: App = initAdminApp();
export const adminDb = getFirestore(app);
export const AdminTimestamp = Timestamp;
