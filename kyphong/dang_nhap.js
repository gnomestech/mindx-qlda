  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-analytics.js";
  import{
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithEmailAndPassword
  } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js"; 
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyDYaHgw7USGhAnkD0GNc16mneog9qSM0so",
    authDomain: "blhd-dbc18.firebaseapp.com",
    projectId: "blhd-dbc18",
    storageBucket: "blhd-dbc18.firebasestorage.app",
    messagingSenderId: "286534910235",
    appId: "1:286534910235:web:3206bc8e0e4844f8b953be",
    measurementId: "G-270YXWXDLT"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
  const auth = getAuth(app);
  const googleProvider = new GoogleAuthProvider();

  window.dangNhap = function(){
  signInWithPopup(auth, googleProvider).then(() => {
    window.location.href = "main.html";
  })};

   window.dangNhapEmail = function(){
    const email = document.getElementById("email").value;
    const password = document.getElementById("matkhau").value;
    signInWithEmailAndPassword(auth,email,password).then(function(result){
      window.location.href="main.html";
    })
  }