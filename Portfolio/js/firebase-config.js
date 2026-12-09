// ==========================================================================
// FIREBASE CONFIGURATION (PUBLIC WEB IDENTIFIER ONLY — SAFE FOR PUBLIC REPO)
// File: js/firebase-config.js
//
// Instructions:
// 1. Create a free Firebase project at https://console.firebase.google.com/
// 2. Register a Web App and paste your firebaseConfig values below.
// 3. Set enabled: true
// 4. Enable Email/Password Auth, create ONLY your admin account, and lock
//    Firestore write rules to your UID (see FIREBASE_SETUP.md).
// ==========================================================================

window.PORTFOLIO_FIREBASE_CONFIG = {
    // Change this to true after pasting your real Firebase project values below
    enabled: true,

    // Paste your Firebase Web App config from Firebase Console -> Project Settings
    firebaseConfig: {
  	apiKey: "AIzaSyC5v9XGA1bDQrBMahrRzmM38ZOqxO482yw",
  	authDomain: "jigar-portfolio-b3a73.firebaseapp.com",
  	projectId: "jigar-portfolio-b3a73",
  	storageBucket: "jigar-portfolio-b3a73.firebasestorage.app",
  	messagingSenderId: "83530028993",
  	appId: "1:83530028993:web:23de09ef2ad4285afdc140",
  	measurementId: "G-7FJPC5C8J4"
    },

    // Firestore document path where live portfolio content is stored
    collection: "portfolio",
    document: "content"
};









