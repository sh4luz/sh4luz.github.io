import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type Auth,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  query,
  onSnapshot,
  orderBy,
  doc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
  setDoc,
  getDoc,
  arrayUnion,
  arrayRemove,
  type Firestore,
} from 'firebase/firestore';

interface FirebaseConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  measurementId?: string;
}

export interface FirebaseBundle {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

let cachedPromise: Promise<FirebaseBundle> | null = null;

export function initFirebase(): Promise<FirebaseBundle> {
  if (!cachedPromise) {
    cachedPromise = (async () => {
      const res = await fetch('/firebase-applet-config.json');
      if (!res.ok) {
        throw new Error(`Failed to load Firebase config (${res.status})`);
      }
      const config = (await res.json()) as FirebaseConfig;
      const app = initializeApp(config);
      const db = config.firestoreDatabaseId
        ? getFirestore(app, config.firestoreDatabaseId)
        : getFirestore(app);
      const auth = getAuth(app);
      return { app, auth, db };
    })().catch((err) => {
      cachedPromise = null;
      throw err;
    });
  }
  return cachedPromise;
}

export async function signInWithGoogle(): Promise<void> {
  const { auth } = await initFirebase();
  const provider = new GoogleAuthProvider();
  await signInWithPopup(auth, provider);
}

export async function signOutUser(): Promise<void> {
  const { auth } = await initFirebase();
  await signOut(auth);
}

export {
  onAuthStateChanged,
  collection,
  addDoc,
  query,
  onSnapshot,
  orderBy,
  doc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
  setDoc,
  getDoc,
  arrayUnion,
  arrayRemove,
};
