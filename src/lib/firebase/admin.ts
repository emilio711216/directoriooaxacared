// src/lib/firebase/admin.ts
import 'server-only';
import { config } from 'dotenv';
import { resolve } from 'path';
import { getApps, initializeApp, cert, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

// Force load environment variables from the root of the project.
// This is the definitive fix for the UNAUTHENTICATED error.
config({ path: resolve(process.cwd(), '.env.local') });
config({ path: resolve(process.cwd(), '.env') });


const hasSA =
  !!process.env.FIREBASE_PROJECT_ID &&
  !!process.env.FIREBASE_CLIENT_EMAIL &&
  !!process.env.FIREBASE_PRIVATE_KEY;

const app = getApps().length
  ? getApps()[0]
  : initializeApp(
      hasSA
        ? {
            credential: cert({
              projectId: process.env.FIREBASE_PROJECT_ID!,
              clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
              privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
            }),
            projectId: process.env.FIREBASE_PROJECT_ID!,
          }
        : {
            credential: applicationDefault(),
            projectId: process.env.FIREBASE_PROJECT_ID,
          }
    );

export const adminDb = getFirestore(app);
export const AdminTimestamp = Timestamp;
