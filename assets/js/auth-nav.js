import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { auth, firebaseConfigured } from "./auth.js";

const accountLinks = document.querySelectorAll("[data-account-link]");
if (firebaseConfigured && auth) {
  onAuthStateChanged(auth, (user) => {
    accountLinks.forEach((link) => {
      link.textContent = user ? "My Account" : "Sign in";
      link.setAttribute("aria-label", user ? "Open your GlowMaid account" : "Sign in to GlowMaid");
    });
  });
}
