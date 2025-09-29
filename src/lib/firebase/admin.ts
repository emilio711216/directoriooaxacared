
// src/lib/firebase/admin.ts
import 'server-only';
import { initializeApp, getApps, App, applicationDefault, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

function init() {
  if (getApps().length) return getApps()[0];

  // 1) Intento: ADC (App Hosting / Cloud Run / Functions)
  try {
    const app = initializeApp({ credential: applicationDefault() });
    console.log("Firebase Admin SDK initialized with Application Default Credentials.");
    return app;
  } catch (e: any) {
    console.warn("ADC initialization failed:", e.message);
    // 2) Fallback local/otros: variables de entorno
    console.log("Falling back to environment variables for Firebase Admin SDK.");
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    
    if (!projectId || !clientEmail || !privateKey) {
      throw new Error('Missing Firebase Admin credentials for local fallback. Ensure FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY are set.');
    }

    try {
        return initializeApp({
            credential: cert({ projectId, clientEmail, privateKey }),
        });
    } catch (certError: any) {
        console.error("Failed to initialize with cert credentials:", certError.message);
        throw new Error("Could not initialize Firebase Admin SDK with either ADC or cert credentials.");
    }
  }
}

const app: App = init();
export const adminDb = getFirestore(app);
export const AdminTimestamp = Timestamp;
