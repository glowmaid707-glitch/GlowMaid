import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { auth, firebaseConfigured } from "./auth.js";

const accountLinks = document.querySelectorAll("[data-account-link]");

function renderAccountLink(link, user) {
  link.replaceChildren();
  link.classList.toggle("has-avatar", Boolean(user));
  link.setAttribute("aria-label", user ? "Open your GlowMaid account" : "Sign in to GlowMaid");
  link.href = "account.html";

  if (user?.photoURL) {
    const image = document.createElement("img");
    image.className = "account-avatar";
    image.src = user.photoURL;
    image.alt = "";
    image.referrerPolicy = "no-referrer";
    link.append(image);
  } else if (user) {
    const fallback = document.createElement("span");
    fallback.className = "account-avatar account-avatar-fallback";
    fallback.textContent = (user.displayName || user.email || "G").trim().charAt(0).toUpperCase();
    fallback.setAttribute("aria-hidden", "true");
    link.append(fallback);
  } else {
    link.textContent = "Sign in";
  }
}

if (firebaseConfigured && auth) {
  onAuthStateChanged(auth, (user) => {
    accountLinks.forEach((link) => renderAccountLink(link, user));
  });
} else {
  accountLinks.forEach((link) => renderAccountLink(link, null));
}
