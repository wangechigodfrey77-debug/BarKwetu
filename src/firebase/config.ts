import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  memoryLocalCache,
  Firestore,
  setLogLevel,
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import firebaseConfigData from '../../firebase-applet-config.json';

// Suppress transient network warning logs from Firestore client
try {
  setLogLevel('silent');
} catch {
  // ignore
}

// Suppress transient offline transition warnings in developer console
if (typeof window !== 'undefined') {
  const origWarn = console.warn;
  const origError = console.error;

  const isFirestoreNetworkNoise = (args: any[]) => {
    return args.some(
      (arg) =>
        typeof arg === 'string' &&
        (arg.includes('Could not reach Cloud Firestore backend') ||
         arg.includes("Backend didn't respond within 10 seconds") ||
         arg.includes('operate in offline mode until it is able to successfully connect'))
    );
  };

  console.warn = (...args: any[]) => {
    if (isFirestoreNetworkNoise(args)) return;
    origWarn.apply(console, args);
  };

  console.error = (...args: any[]) => {
    if (isFirestoreNetworkNoise(args)) return;
    origError.apply(console, args);
  };
}

const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey,
  authDomain: firebaseConfigData.authDomain,
  projectId: firebaseConfigData.projectId,
  storageBucket: firebaseConfigData.storageBucket,
  messagingSenderId: firebaseConfigData.messagingSenderId,
  appId: firebaseConfigData.appId,
};

// Initialize Firebase
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with robust local caching
let firestoreInstance: Firestore;
try {
  firestoreInstance = initializeFirestore(
    app,
    {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    },
    firebaseConfigData.firestoreDatabaseId || undefined
  );
} catch (e) {
  try {
    firestoreInstance = initializeFirestore(
      app,
      {
        localCache: memoryLocalCache(),
      },
      firebaseConfigData.firestoreDatabaseId || undefined
    );
  } catch {
    firestoreInstance = firebaseConfigData.firestoreDatabaseId
      ? getFirestore(app, firebaseConfigData.firestoreDatabaseId)
      : getFirestore(app);
  }
}

export const db = firestoreInstance;

// Initialize Firebase Auth
export const auth = getAuth(app);

