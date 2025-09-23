
// src/lib/firebase/admin.ts
import 'server-only';
import { getApps, initializeApp, cert, App } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

let app: App;

// The service account JSON is now expected in this environment variable.
// This is a more robust way to handle server-side authentication.
const serviceAccountJson = process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT;

if (getApps().length === 0) {
  if (serviceAccountJson) {
    const serviceAccount = JSON.parse(serviceAccountJson);
    app = initializeApp({
      credential: cert(serviceAccount),
    });
  } else {
    // Fallback for environments where Application Default Credentials are set up.
    console.warn("FIREBASE_ADMIN_SERVICE_ACCOUNT env var not set. Falling back to default credentials.");
    app = initializeApp();
  }
} else {
  app = getApps()[0];
}

const adminDb = getFirestore(app);
const AdminTimestamp = Timestamp;

export { adminDb, AdminTimestamp };
