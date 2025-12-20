// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, User } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Allowed email addresses
const ALLOWED_EMAILS = [
  "luis.angel@matchmindnet.com",
  "langelmd@gmail.com",
  "williszhang@google.com"
];

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();

// Sign in with Google
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Check if user email is in the allowed list
    if (!ALLOWED_EMAILS.includes(user.email || "")) {
      // Sign out the user if not authorized
      await signOut(auth);
      throw new Error(`Access denied. Email ${user.email} is not authorized to use this application.`);
    }
    
    return user;
  } catch (error) {
    console.error("Error during sign in:", error);
    throw error;
  }
}

// Sign out
export async function signOutUser() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error during sign out:", error);
    throw error;
  }
}

// Auth state observer
export function onAuthStateChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, (user) => {
    // If user is signed in, check if they're still in the allowed list
    if (user && !ALLOWED_EMAILS.includes(user.email || "")) {
      signOut(auth);
      callback(null);
    } else {
      callback(user);
    }
  });
}
