import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getFunctions, type Functions } from 'firebase/functions';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const env = import.meta.env;

/**
 * Firebase web config.
 *
 * Paste your Firebase project's web app config into `.env` (see `.env.example`).
 * These values are safe to ship to the browser; security is enforced by
 * Firestore/Storage rules, not by hiding the config.
 */
export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: env.VITE_FIREBASE_APP_ID ?? '',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID ?? '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
);

export const functionsRegion = env.VITE_FIREBASE_FUNCTIONS_REGION || 'us-central1';

/** Paystack public key (safe to ship). The secret key lives only in Cloud Functions. */
export const paystackPublicKey = env.VITE_PAYSTACK_PUBLIC_KEY ?? '';

/** Paystack currency. Paystack does not support PHP, so charges default to USD. */
export const paystackCurrency = (env.VITE_PAYSTACK_CURRENCY || 'USD').toUpperCase();

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;
let functions: Functions | null = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  functions = getFunctions(app, functionsRegion);
}

export { app, auth, db, storage, functions };
