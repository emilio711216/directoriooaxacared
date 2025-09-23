
// src/lib/firebase/admin.ts
import 'server-only';
import { getApps, initializeApp, type App, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

let app: App;

if (getApps().length === 0) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!serviceAccount) {
    throw new Error('The FIREBASE_SERVICE_ACCOUNT_JSON environment variable was not found. It is required for server-side Firebase authentication.');
  }

  try {
    const parsedServiceAccount = JSON.parse(serviceAccount);
    app = initializeApp({
      credential: cert(parsedServiceAccount),
    });
  } catch (e) {
    console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON. Make sure it's a valid JSON string.", e);
    throw new Error("Could not initialize Firebase Admin SDK. Service account JSON is invalid.");
  }

} else {
  app = getApps()[0];
}

const adminDb = getFirestore(app);
const AdminTimestamp = Timestamp;

export { adminDb, AdminTimestamp };
