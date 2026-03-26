/**
 * firebase.ts – Inicialización de Firebase.
 *
 * Si las variables de entorno NEXT_PUBLIC_FIREBASE_* no están configuradas,
 * `db` exporta como `null` y toda la app cae automáticamente al respaldo
 * en localStorage, sin errores en consola.
 */

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';

const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

// Firebase solo se inicializa si ambas variables críticas están presentes
const isConfigured = Boolean(apiKey && projectId);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

if (isConfigured) {
  const firebaseConfig = {
    apiKey,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };

  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  db = getFirestore(app);
}

export { db };
export const firebaseEnabled = isConfigured;
