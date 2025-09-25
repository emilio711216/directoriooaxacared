// This is a placeholder for the actual admin SDK initialization.
// In a real deployed environment (like Cloud Functions or App Hosting),
// you often don't need to pass credentials if the service account has the right permissions.
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp, FieldValue } from 'firebase-admin/firestore';

let app: App;

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : null;

if (!getApps().length) {
  app = initializeApp({
    credential: serviceAccount ? cert(serviceAccount) : undefined,
  });
} else {
  app = getApps()[0];
}

const adminDb = getFirestore(app);

export { adminDb, FieldValue, Timestamp as AdminTimestamp };
