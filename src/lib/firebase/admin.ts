// src/lib/firebase/admin.ts
import 'server-only';
import { getApps, initializeApp, applicationDefault, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

const adminApp: App = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: applicationDefault(),
    });

export const adminAuth = getAuth(adminApp);
export const adminDb = getFirestore(adminApp);
export const AdminTimestamp = Timestamp;
