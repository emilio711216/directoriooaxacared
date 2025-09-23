
// src/lib/firebase/admin.ts
import 'server-only';
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

let app: App;

if (!getApps().length) {
  // This will use the service account credentials provided by the environment
  // in a managed Cloud environment.
  app = initializeApp();
} else {
  app = getApps()[0];
}

const adminDb = getFirestore(app);
const AdminTimestamp = Timestamp;

export { adminDb, AdminTimestamp };
