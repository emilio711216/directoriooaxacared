
// src/lib/firebase/admin.ts
import 'server-only';
import { initializeApp, getApps, App, applicationDefault, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

function init() {
  if (getApps().length) return getApps()[0];

  // 1) Intento: ADC (App Hosting / Cloud Run / Functions)
  try {
    return initializeApp({ credential: applicationDefault() });
  } catch {
    // 2) Fallback local/otros: variables de entorno
    console.log("ADC failed, falling back to environment variables for Firebase Admin SDK.");
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    
    if (!projectId || !clientEmail || !privateKey) {
      throw new Error('Missing Firebase Admin credentials for local fallback.');
    }
    return initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
  }
}

const app: App = init();
export const adminDb = getFirestore(app);
export const AdminTimestamp = Timestamp;
