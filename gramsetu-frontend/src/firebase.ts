import { initializeApp } from "firebase/app";

// Web app configuration for Firebase project "gramsethu-7cf47".
// These values identify the project and are safe to ship in browser code.
// All data reads/writes go through the Express backend (Firebase Admin SDK),
// and Firestore rules deny direct browser access.
const firebaseConfig = {
  apiKey: "AIzaSyBQZ9lSKk5Yn1m6_jpJQh5FngVKZmjIGmk",
  authDomain: "gramsethu-7cf47.firebaseapp.com",
  projectId: "gramsethu-7cf47",
  storageBucket: "gramsethu-7cf47.firebasestorage.app",
  messagingSenderId: "1001948407373",
  appId: "1:1001948407373:web:dbdff6b15ae0e3a8935e04",
};

export const firebaseApp = initializeApp(firebaseConfig);
