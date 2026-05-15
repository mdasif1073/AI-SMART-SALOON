import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCZRe_OafTnGFTXxnwiJfXoe1kpel8JECM",
  authDomain: "ai-smart-saloon.firebaseapp.com",
  projectId: "ai-smart-saloon",
  storageBucket: "ai-smart-saloon.firebasestorage.app",
  messagingSenderId: "16507790401",
  appId: "1:16507790401:web:fe58d21d7f3704e2cdd2c0",
  measurementId: "G-TDE21BM5K2"
};

// Initialize Firebase only if it hasn't been initialized already
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);

// Analytics only works in browser environments
export const initAnalytics = async () => {
  if (typeof window !== "undefined" && await isSupported()) {
    return getAnalytics(app);
  }
  return null;
};
