
import 'server-only';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

function initAdminApp(): App {
  // Si ya hay una app inicializada, la retornamos para evitar errores.
  if (getApps().length) {
    return getApps()[0];
  }

  // En un entorno de Google Cloud (App Hosting, Cloud Run, Functions)
  // o en local con `gcloud auth application-default login`,
  // initializeApp() sin argumentos funciona automáticamente.
  try {
    return initializeApp();
  } catch (error: any) {
    console.error('Firebase Admin SDK initialization failed.', error);
    throw new Error('Could not initialize Firebase Admin SDK. Check server logs for details.');
  }
}

const adminApp: App = initAdminApp();

export const adminDb = getFirestore(adminApp);
export const adminAuth = getAuth(adminApp);
export const AdminTimestamp = Timestamp;
