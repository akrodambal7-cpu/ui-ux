/**
 * config.js
 * @author seddik (SCRUM-48 — Authentification Firebase)
 * Firebase SDK initialization for project "repito-cd1b1".
 */
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDCYKsREJpX11ZFwNNWuiqbiZYMXyqdiGk',
  authDomain: 'repito-cd1b1.firebaseapp.com',
  projectId: 'repito-cd1b1',
  storageBucket: 'repito-cd1b1.firebasestorage.app',
  messagingSenderId: '929839695606',
  appId: '1:929839695606:web:d8a7c56cf249fcebfbced7',
  measurementId: 'G-YDGMF2FB8Q',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
