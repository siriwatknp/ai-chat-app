import { initializeApp, type FirebaseApp } from "firebase/app";

export let app: FirebaseApp | null = null;

const configString = import.meta.env.VITE_FIREBASE_CONFIG;
if (configString) {
  try {
    const firebaseConfig = JSON.parse(configString);
    if (firebaseConfig.apiKey && firebaseConfig.projectId) {
      app = initializeApp(firebaseConfig);
    }
  } catch {
    console.error("Invalid VITE_FIREBASE_CONFIG JSON");
  }
}
