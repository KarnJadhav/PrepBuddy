// Replace the config below with your Firebase project config
import { initializeApp } from 'firebase/app';

import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';


const firebaseConfig = {
  apiKey: "AIzaSyDmhtxxRyZVLBGPYjs7t2rJktNci9CJhXY",
  authDomain: "prepbuddy-47ae1.firebaseapp.com",
  projectId: "prepbuddy-47ae1",
  storageBucket: "prepbuddy-47ae1.firebasestorage.app",
  messagingSenderId: "755135324593",
  appId: "1:755135324593:web:bcfe720a4919bab7b0dd90",
  measurementId: "G-0BWX15W5L2"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
