// src/lib/firebase/admin.ts
import 'server-only';
import { config } from 'dotenv';
import { resolve } from 'path';
import { getApps, initializeApp, cert, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

// Force load environment variables from the root of the project.
config({ path: resolve(process.cwd(), '.env.local') });
config({ path: resolve(process.cwd(), '.env') });

const app = getApps().length
  ? getApps()[0]
  : initializeApp({
        credential: applicationDefault(),
        projectId: process.env.FIREBASE_PROJECT_ID,
    });

export const adminDb = getFirestore(app);
export const AdminTimestamp = Timestamp;
