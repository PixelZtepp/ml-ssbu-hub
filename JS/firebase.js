// FIREBASE CONFIG

const firebaseConfig = {
    apiKey: "AIzaSyBejbN2Dlep1CfTQ8Ka7YMXbr-ouXZa3bc",
            authDomain: "rankingml.firebaseapp.com",
            projectId: "rankingml",
            storageBucket: "rankingml.firebasestorage.app",
            messagingSenderId: "837031749431",
            appId: "1:837031749431:web:5258e2eadc5a28e0329cb2"
};

// INIT

firebase.initializeApp(firebaseConfig);

const db = firebase.firestore();
const auth = firebase.auth();

// AUTH

const provider = new firebase.auth.GoogleAuthProvider();

function login() {
    firebase.auth().signInWithPopup(provider);
}