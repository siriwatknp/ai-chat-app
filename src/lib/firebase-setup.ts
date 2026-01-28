import { initializeApp, type FirebaseApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getFunctions, type Functions } from "firebase/functions";

export let app: FirebaseApp | null = null;
export let db: Firestore | null = null;
export let functions: Functions | null = null;

const configString = import.meta.env.VITE_FIREBASE_CONFIG;
if (configString) {
  try {
    const firebaseConfig = JSON.parse(configString);
    if (firebaseConfig.apiKey && firebaseConfig.projectId) {
      app = initializeApp(firebaseConfig);
      db = getFirestore(app);
      functions = getFunctions(app);
    }
  } catch {
    console.error("Invalid VITE_FIREBASE_CONFIG JSON");
  }
}
