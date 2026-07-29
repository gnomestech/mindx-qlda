// Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD0tSkJDIVYMjE2xAiJOtYTe-vNaaGGCvo",
  authDomain: "jsi21-lesson4.firebaseapp.com",
  databaseURL: "https://jsi21-lesson4-default-rtdb.firebaseio.com",
  projectId: "jsi21-lesson4",
  storageBucket: "jsi21-lesson4.firebasestorage.app",
  messagingSenderId: "808995962502",
  appId: "1:808995962502:web:c864fdf949cc6b6e56db07",
  measurementId: "G-275KG8Z8FT"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
const auth = firebase.auth();
const provider = new firebase.auth.GoogleAuthProvider();

// Initialize Firestore
const db = firebase.firestore();

// Export for use in other files
window.auth = auth;
window.provider = provider;
window.firebase = firebase;
window.db = db; 