
// src/lib/firebase/admin.ts
import 'server-only';
import { config } from 'dotenv';
import { resolve } from 'path';
import { getApps, initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

// Force load environment variables from the root of the project.
config({ path: resolve(process.cwd(), '.env.local') });
config({ path: resolve(process.cwd(), '.env') });

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.GOOGLE_CLIENT_EMAIL,
  // The private key must have newlines replaced to be valid
  privateKey: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};

const app = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });

export const adminDb = getFirestore(app);
export const AdminTimestamp = Timestamp;
