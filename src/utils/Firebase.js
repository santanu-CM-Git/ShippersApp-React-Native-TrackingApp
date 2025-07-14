import * as firebase from "firebase/app"

const firebaseConfig = {
    apiKey: "AIzaSyC-vCkuuBqnsZcSwSXvMDMyHM88-NssTCQ",
    authDomain: 'ShipperApp-dd55a.firebaseapp.com',
    databaseURL: "https://ShipperApp-dd55a-default-rtdb.firebaseio.com/",
    projectId: 'ShipperApp-dd55a',
    storageBucket: 'ShipperApp-dd55a.appspot.com',
    messagingSenderId: '705575053072',
    appId: '1:705575053072:android:03482b18254c411a7b2795',
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

export default firebase;
