import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getAuth
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  getFirestore
} from 'firebase/firestore';

export function createFirebaseServices(environment = import.meta.env) {
  const config = {
    apiKey: environment.VITE_FIREBASE_API_KEY,
    authDomain: environment.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: environment.VITE_FIREBASE_PROJECT_ID,
    storageBucket: environment.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: environment.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: environment.VITE_FIREBASE_APP_ID
  };
  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length) {
    throw new Error(`Configuração Firebase ausente: ${missing.join(', ')}.`);
  }

  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);

  if (environment.VITE_USE_FIREBASE_EMULATOR === 'true') {
    const authUrl = environment.VITE_AUTH_EMULATOR_URL;
    const firestoreHost = environment.VITE_FIRESTORE_EMULATOR_HOST;
    const firestorePort = Number(environment.VITE_FIRESTORE_EMULATOR_PORT);
    if (!authUrl || !firestoreHost || !Number.isInteger(firestorePort) || firestorePort <= 0) {
      throw new Error('Configure os endereços dos emuladores Firebase no ambiente.');
    }
    connectAuthEmulator(auth, authUrl, { disableWarnings: true });
    connectFirestoreEmulator(db, firestoreHost, firestorePort);
  }

  return { app, auth, db };
}
