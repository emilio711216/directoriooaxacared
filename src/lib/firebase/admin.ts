// src/lib/firebase/admin.ts
import 'server-only';
import { getApps, initializeApp, type App } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

let app: App;

if (getApps().length === 0) {
    app = initializeApp();
} else {
  app = getApps()[0];
}

const adminDb = getFirestore(app);
const AdminTimestamp = Timestamp;

export { adminDb, AdminTimestamp };
