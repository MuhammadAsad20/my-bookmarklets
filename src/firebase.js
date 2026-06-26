import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Aapki asli Firebase keys jo maine aapke screenshot se utha li hain
const firebaseConfig = {
  apiKey: 'AIzaSyAVJuye7XZtsSNtvV3HNA13dwMt69tDimU',
  authDomain: '://firebaseapp.com',
  projectId: 'bookmarklet-dashboard',
  storageBucket: 'bookmarklet-dashboard.firebasestorage.app',
  messagingSenderId: '857380787384',
  appId: '1:857380787384:web:17860561d12c28b1f7104d',
};

// Firebase ko initialize karein aur Firestore export karein
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
