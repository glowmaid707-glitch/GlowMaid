// Firebase web configuration for GlowMaid.
// These values identify the Firebase project; they are not user passwords.
// Replace the placeholders with the config from Firebase Console > Project settings > Your apps.
export const firebaseConfig = {
  apiKey: "PASTE_FIREBASE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  appId: "PASTE_FIREBASE_APP_ID"
};

export const firebaseConfigured = Object.values(firebaseConfig).every(
  (value) => typeof value === "string" &&
    value.length > 0 &&
    !value.startsWith("PASTE_")
);
