import { FirebaseApp, initializeApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';


// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDSiCtWLhZIJZeu1XJ5PI0Gvffo9UuOO5M",
    authDomain: "fitapex-dfa77.firebaseapp.com",
    projectId: "fitapex-dfa77",
    storageBucket: "fitapex-dfa77.firebasestorage.app",
    messagingSenderId: "567476081706",
    appId: "1:567476081706:web:5aba0fc72d38b9e7d01f53",
    measurementId: "G-678VN8C5FR"
};

// Initialize Firebase
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;


try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);

} catch (error) {
    console.error('Firebase initialization error:', error);
}

export { app, auth, db };
