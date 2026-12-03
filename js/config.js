/* ============================================================
   EDIT HERE
   ============================================================ */

// SHA-256 of each accepted 6-digit code (the codes themselves aren't written
// here: this repo is public). Any one of them opens the site.
// Add a code: run  printf '123456' | shasum -a 256  in Terminal and paste the result.
window.PIN_HASHES = [
  "1a1bf22ca9296cdab81cd71c11d2061f25618a6549041ad29289ec8e4d6dae97", // our anniversary
  "91b4d142823f7d20c5f08df69122de43f35f057a988d9619f6d3138485c9a203", // the simple one
];

// Firebase web config (Project settings → Your apps → Web).
// While apiKey is empty, the letter is saved in this browser only — good for testing.
window.FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};
