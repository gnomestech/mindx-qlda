// Firebase Configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBxfFShTB4hFal0W1JPSkJ5BvVa8KmXufQ",
  authDomain: "quanlythongbaothongke.firebaseapp.com",
  databaseURL: "https://quanlythongbaothongke-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "quanlythongbaothongke",
  storageBucket: "quanlythongbaothongke.firebasestorage.app",
  messagingSenderId: "890088378175",
  appId: "1:890088378175:web:df88a9821d1439ac514d8a",
  measurementId: "G-5KXJDM015X"
};
// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// Initialize services
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();
const serverTimestamp = firebase.firestore.FieldValue.serverTimestamp;

console.log('Firebase initialized successfully');