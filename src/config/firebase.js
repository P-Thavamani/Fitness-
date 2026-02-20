// Use Firebase compat layer for better React Native compatibility
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDhE9n0VHfAPTwluy5944WqAt7gFsVaAsE",
  authDomain: "system-fitness-7a007.firebaseapp.com",
  projectId: "system-fitness-7a007",
  storageBucket: "system-fitness-7a007.firebasestorage.app",
  messagingSenderId: "37164249804",
  appId: "1:37164249804:android:7a387ce2dc7d5d5a358869",
};

// Initialize Firebase app if not already initialized
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Get auth and firestore instances using compat API
const auth = firebase.auth();
const db = firebase.firestore();

export { auth, db, firebase };
export default firebase;
