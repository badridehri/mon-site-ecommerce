// firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBkfMYRAq4AOIizpwCbDLciw4mdX4KO0As",
  authDomain: "test-3e589.firebaseapp.com",
  projectId: "test-3e589",
  storageBucket: "test-3e589.firebasestorage.app",
  messagingSenderId: "946182477225",
  appId: "1:946182477225:web:6011f7737247b7b1c120b8",
  measurementId: "G-JL3DFQ43P7"
};

// Initialisation de Firebase
const app = initializeApp(firebaseConfig);

// Initialisation de Firestore
export const db = getFirestore(app);
