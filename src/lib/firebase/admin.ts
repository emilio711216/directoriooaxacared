
// src/lib/firebase/admin.ts
import 'server-only';
import { getApps, initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

// When running in a Google Cloud environment, the SDK will automatically
// discover the service account credentials and initialize.
const app = getApps().length
  ? getApps()[0]
  : initializeApp();

const adminDb = getFirestore(app);
const AdminTimestamp = Timestamp;

export { adminDb, AdminTimestamp };
