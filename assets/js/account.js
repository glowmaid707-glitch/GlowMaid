import { onAuthStateChanged, signInWithPopup, signInWithRedirect, getRedirectResult, signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { auth, googleProvider, firebaseConfigured } from "./auth.js";

const signInButton = document.getElementById("googleSignIn");
const signOutButton = document.getElementById("signOut");
const status = document.getElementById("authStatus");
const notice = document.getElementById("setupNotice");
const signInView = document.getElementById("signInView");
const dashboard = document.getElementById("accountDashboard");
const nameEls = document.querySelectorAll("[data-user-name]");
const emailEls = document.querySelectorAll("[data-user-email]");
const photoEls = document.querySelectorAll("[data-user-photo]");
const tabButtons = document.querySelectorAll("[data-account-tab]");
const tabPanels = document.querySelectorAll("[data-account-panel]");
const cookieStatus = document.getElementById("accountCookieStatus");
const analyticsToggle = document.getElementById("analyticsCookies");

function message(value, error = false) {
  if (!status) return;
  status.textContent = value;
  status.dataset.error = String(error);
}

function explain(error) {
  return ({
    "auth/popup-closed-by-user": "The sign-in window was closed before finishing.",
    "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups and try again.",
    "auth/unauthorized-domain": "This website domain has not been authorized in Firebase yet.",
    "auth/network-request-failed": "Network connection failed. Check your connection and try again."
  })[error.code] || "Sign-in could not be completed. Please try again.";
}

function showTab(tabName) {
  tabButtons.forEach((button) => {
    const active = button.dataset.accountTab === tabName;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });
  tabPanels.forEach((panel) => {
    panel.hidden = panel.dataset.accountPanel !== tabName;
  });
}

function renderUser(user) {
  const displayName = user.displayName || "GlowMaid customer";
  const email = user.email || "";
  nameEls.forEach((element) => { element.textContent = displayName; });
  emailEls.forEach((element) => { element.textContent = email; });
  photoEls.forEach((image) => {
    if (user.photoURL) {
      image.src = user.photoURL;
      image.hidden = false;
    } else {
      image.hidden = true;
      image.removeAttribute("src");
    }
  });
}

function readConsent() {
  try {
    return JSON.parse(localStorage.getItem("glowmaid-cookie-consent") || "null");
  } catch {
    return null;
  }
}

function renderCookiePreference() {
  const consent = readConsent();
  if (analyticsToggle) analyticsToggle.checked = Boolean(consent?.analytics);
  if (cookieStatus) {
    cookieStatus.textContent = consent
      ? "Your cookie preferences are saved on this device."
      : "You have not saved optional cookie preferences on this device.";
  }
}

function saveCookiePreference(analytics) {
  const consent = {
    necessary: true,
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem("glowmaid-cookie-consent", JSON.stringify(consent));
  renderCookiePreference();
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => showTab(button.dataset.accountTab));
});

analyticsToggle?.addEventListener("change", () => {
  saveCookiePreference(analyticsToggle.checked);
});

document.getElementById("saveCookiePreferences")?.addEventListener("click", () => {
  saveCookiePreference(Boolean(analyticsToggle?.checked));
  if (cookieStatus) cookieStatus.textContent = "Your cookie preferences have been saved.";
});

document.getElementById("resetCookiePreferences")?.addEventListener("click", () => {
  localStorage.removeItem("glowmaid-cookie-consent");
  renderCookiePreference();
  if (cookieStatus) cookieStatus.textContent = "Optional cookie preferences have been reset.";
});

if (!firebaseConfigured) {
  notice.hidden = false;
  signInButton.disabled = true;
  message("Google sign-in is not connected yet. Firebase setup is required.", true);
} else {
  notice.hidden = true;
  try {
    await getRedirectResult(auth);
  } catch (error) {
    message(explain(error), true);
  }

  signInButton.addEventListener("click", async () => {
    signInButton.disabled = true;
    message("Connecting securely to Google…");
    try {
      if (matchMedia("(max-width: 700px)").matches) {
        await signInWithRedirect(auth, googleProvider);
      } else {
        await signInWithPopup(auth, googleProvider);
      }
    } catch (error) {
      console.error("GlowMaid Google sign-in failed:", error);
      message(explain(error), true);
      signInButton.disabled = false;
    }
  });

  signOutButton.addEventListener("click", async () => {
    signOutButton.disabled = true;
    try {
      await signOut(auth);
      message("You have signed out.");
    } catch (error) {
      console.error("GlowMaid sign-out failed:", error);
      message("Sign-out could not be completed. Please try again.", true);
    } finally {
      signOutButton.disabled = false;
    }
  });

  onAuthStateChanged(auth, (user) => {
    const signedIn = Boolean(user);
    signInView.hidden = signedIn;
    dashboard.hidden = !signedIn;
    if (user) {
      renderUser(user);
      renderCookiePreference();
      message("You're signed in with Google.");
    } else {
      message("Sign in to manage your GlowMaid account.");
    }
  });
}
