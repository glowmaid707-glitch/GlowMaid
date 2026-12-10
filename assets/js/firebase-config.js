// Firebase web configuration for GlowMaid.
// These public client values identify the Firebase project; never put private service-account keys here.
export const firebaseConfig = {
  apiKey: "AIzaSyCLXbRJOyR3s_x_ZrCWCW8pkabX50RVvNA",
  authDomain: "glowmaid-e7816.firebaseapp.com",
  projectId: "glowmaid-e7816",
  storageBucket: "glowmaid-e7816.firebasestorage.app",
  messagingSenderId: "965556207607",
  appId: "1:965556207607:web:128c6f7b5ea6dd8884f8f2"
};

export const firebaseConfigured = Object.values(firebaseConfig).every(
  (value) => typeof value === "string" && value.length > 0
);
