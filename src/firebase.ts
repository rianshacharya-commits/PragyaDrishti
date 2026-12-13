// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD_CavvYERqV6omPtlhD_aVyMsi3aQ3UiU",
  authDomain: "pragyadrishti-54cf3.firebaseapp.com",
  projectId: "pragyadrishti-54cf3",
  storageBucket: "pragyadrishti-54cf3.firebasestorage.app",
  messagingSenderId: "1086046973267",
  appId: "1:1086046973267:web:4f6c4ae3e6eb08d685c5a6",
  measurementId: "G-LQRH839HSD"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

// Safe Analytics initialization (only in browser environment when supported)
let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== "undefined") {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Analytics not supported or blocked
    });
}

export { analytics };
