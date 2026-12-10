import { onAuthStateChanged, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { auth, googleProvider, firebaseConfigured } from "./auth.js";

const $ = (selector) => document.querySelector(selector);
const signInButton = $("#googleSignIn");
const signOutButton = $("#signOut");
const status = $("#authStatus");
const notice = $("#setupNotice");
const signInView = $("#signInView");
const dashboard = $("#accountDashboard");
const emailForm = $("#emailAuthForm");
const emailInput = $("#authEmail");
const passwordInput = $("#authPassword");
const confirmGroup = $("#confirmPasswordGroup");
const confirmInput = $("#authConfirmPassword");
const emailSubmit = $("#emailSubmit");
const toggleAuthMode = $("#toggleAuthMode");
const forgotPassword = $("#forgotPassword");
const nameEls = document.querySelectorAll("[data-user-name]");
const emailEls = document.querySelectorAll("[data-user-email]");
const photoEls = document.querySelectorAll("[data-user-photo]");
const providerEls = document.querySelectorAll("[data-account-provider]");
const tabButtons = document.querySelectorAll("[data-account-tab]");
const tabPanels = document.querySelectorAll("[data-account-panel]");
const cookieStatus = $("#accountCookieStatus");
const analyticsToggle = $("#analyticsCookies");
let authMode = "signin";

function message(value, error = false) {
  status.textContent = value;
  status.dataset.error = String(error);
}

function explain(error) {
  const messages = {
    "auth/popup-closed-by-user": "The sign-in window was closed before finishing.",
    "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups and try again.",
    "auth/unauthorized-domain": "This website domain has not been authorized in Firebase yet.",
    "auth/network-request-failed": "Network connection failed. Check your connection and try again.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/email-already-in-use": "An account already exists with this email. Try signing in instead.",
    "auth/weak-password": "Choose a password with at least 6 characters.",
    "auth/user-not-found": "No account was found for that email. Check it or create an account.",
    "auth/wrong-password": "That password is incorrect. Try again or reset it.",
    "auth/invalid-credential": "The email or password is incorrect. Check your details and try again.",
    "auth/too-many-requests": "Too many attempts. Wait a little while and try again.",
    "auth/operation-not-allowed": "Email/password sign-in is not enabled in Firebase yet. Enable it in Firebase Authentication."
  };
  return messages[error.code] || "Authentication could not be completed. Please try again.";
}

function setAuthMode(mode) {
  authMode = mode;
  const creating = mode === "create";
  confirmGroup.hidden = !creating;
  confirmInput.disabled = !creating;
  confirmInput.required = creating;
  passwordInput.autocomplete = creating ? "new-password" : "current-password";
  emailSubmit.textContent = creating ? "Create account" : "Sign in with email";
  toggleAuthMode.textContent = creating ? "Already have an account? Sign in" : "Create an account";
  forgotPassword.hidden = creating;
  message(creating ? "Create your GlowMaid account using your email address." : "Sign in with your email and password.");
}

function showTab(tabName) {
  tabButtons.forEach((button) => {
    const active = button.dataset.accountTab === tabName;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });
  tabPanels.forEach((panel) => { panel.hidden = panel.dataset.accountPanel !== tabName; });
}

function renderUser(user) {
  const displayName = user.displayName || "GlowMaid customer";
  const providers = new Set((user.providerData || []).map((item) => item.providerId));
  const providerLabel = [providers.has("google.com") ? "Google" : null, providers.has("password") ? "Email & password" : null].filter(Boolean).join(" + ") || "Firebase account";
  nameEls.forEach((element) => { element.textContent = displayName; });
  emailEls.forEach((element) => { element.textContent = user.email || ""; });
  providerEls.forEach((element) => { element.textContent = providerLabel; });
  photoEls.forEach((image) => {
    if (user.photoURL) { image.src = user.photoURL; image.hidden = false; }
    else { image.hidden = true; image.removeAttribute("src"); }
  });
}

function readConsent() {
  try { return JSON.parse(localStorage.getItem("glowmaid-cookie-consent") || "null"); }
  catch { return null; }
}
function renderCookiePreference() {
  const consent = readConsent();
  if (analyticsToggle) analyticsToggle.checked = Boolean(consent?.analytics);
  if (cookieStatus) cookieStatus.textContent = consent ? "Your cookie preferences are saved on this device." : "You have not saved optional cookie preferences on this device.";
}
function saveCookiePreference(analytics) {
  localStorage.setItem("glowmaid-cookie-consent", JSON.stringify({ necessary: true, analytics: Boolean(analytics), updatedAt: new Date().toISOString() }));
  renderCookiePreference();
}

tabButtons.forEach((button) => button.addEventListener("click", () => showTab(button.dataset.accountTab)));
analyticsToggle?.addEventListener("change", () => saveCookiePreference(analyticsToggle.checked));
$("#saveCookiePreferences")?.addEventListener("click", () => {
  saveCookiePreference(Boolean(analyticsToggle?.checked));
  if (cookieStatus) cookieStatus.textContent = "Your cookie preferences have been saved.";
});
$("#resetCookiePreferences")?.addEventListener("click", () => {
  localStorage.removeItem("glowmaid-cookie-consent");
  renderCookiePreference();
  if (cookieStatus) cookieStatus.textContent = "Optional cookie preferences have been reset.";
});

toggleAuthMode.addEventListener("click", () => setAuthMode(authMode === "signin" ? "create" : "signin"));
emailForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!firebaseConfigured) return;
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (authMode === "create" && password !== confirmInput.value) {
    message("Your passwords do not match.", true);
    confirmInput.focus();
    return;
  }
  emailSubmit.disabled = true;
  toggleAuthMode.disabled = true;
  message(authMode === "create" ? "Creating your GlowMaid account…" : "Signing in securely…");
  try {
    if (authMode === "create") await createUserWithEmailAndPassword(auth, email, password);
    else await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    console.error("GlowMaid email authentication failed:", error);
    message(explain(error), true);
  } finally {
    emailSubmit.disabled = false;
    toggleAuthMode.disabled = false;
  }
});

forgotPassword.addEventListener("click", async () => {
  if (!firebaseConfigured) return;
  const email = emailInput.value.trim();
  if (!email) {
    message("Enter your email address first, then select Forgot password.", true);
    emailInput.focus();
    return;
  }
  forgotPassword.disabled = true;
  message("Sending a password reset email…");
  try {
    await sendPasswordResetEmail(auth, email);
    message("If an account exists for that address, Firebase has sent a password reset email.");
  } catch (error) {
    console.error("GlowMaid password reset failed:", error);
    message(explain(error), true);
  } finally {
    forgotPassword.disabled = false;
  }
});

if (!firebaseConfigured) {
  notice.hidden = false;
  signInButton.disabled = true;
  emailSubmit.disabled = true;
  toggleAuthMode.disabled = true;
  forgotPassword.disabled = true;
  message("Firebase sign-in is not configured yet. The site owner must complete Firebase setup.", true);
} else {
  notice.hidden = true;
  try { await getRedirectResult(auth); }
  catch (error) { message(explain(error), true); }

  signInButton.addEventListener("click", async () => {
    signInButton.disabled = true;
    message("Connecting securely to Google…");
    try {
      if (matchMedia("(max-width: 700px)").matches) await signInWithRedirect(auth, googleProvider);
      else await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("GlowMaid Google sign-in failed:", error);
      message(explain(error), true);
      signInButton.disabled = false;
    }
  });

  signOutButton.addEventListener("click", async () => {
    signOutButton.disabled = true;
    try { await signOut(auth); message("You have signed out."); }
    catch (error) {
      console.error("GlowMaid sign-out failed:", error);
      message("Sign-out could not be completed. Please try again.", true);
    } finally { signOutButton.disabled = false; }
  });

  onAuthStateChanged(auth, (user) => {
    signInView.hidden = Boolean(user);
    dashboard.hidden = !user;
    if (user) {
      renderUser(user);
      renderCookiePreference();
      const providers = new Set((user.providerData || []).map((item) => item.providerId));
      message(providers.has("google.com") ? "You're signed in with Google." : "You're signed in with your email address.");
    } else message("Sign in to manage your GlowMaid account.");
  });
}
