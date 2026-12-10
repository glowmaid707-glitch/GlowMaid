import { verifyPasswordResetCode, confirmPasswordReset, checkActionCode, applyActionCode } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { auth, firebaseConfigured } from "./auth.js";
import { firebaseConfig } from "./firebase-config.js";

const $ = (selector) => document.querySelector(selector);
const title = $("#pageTitle");
const intro = $("#introText");
const status = $("#actionStatus");
const emailNote = $("#accountEmail");
const resetForm = $("#resetPasswordForm");
const newPassword = $("#newPassword");
const confirmPassword = $("#confirmPassword");
const submitReset = $("#submitReset");
const confirmAction = $("#confirmAction");
const accountLink = $("#accountLink");

function showStatus(message, { error = false, success = false } = {}) {
  status.textContent = message;
  status.dataset.error = String(error);
  status.dataset.success = String(success);
}
function showAccountLink() {
  accountLink.hidden = false;
}
function errorMessage(error) {
  const code = error?.code || "unknown";
  const messages = {
    "auth/expired-action-code": "This reset link has expired. Request a new password-reset email and use its newest link.",
    "auth/invalid-action-code": "Firebase rejected this reset code. It may be invalid or already used. Request a new password-reset email.",
    "auth/user-disabled": "This account is currently disabled. Contact GlowMaid for help.",
    "auth/user-not-found": "The account for this reset link could not be found.",
    "auth/weak-password": "That password does not meet Firebase's password requirements. Choose a stronger password.",
    "auth/network-request-failed": "A network error interrupted the request. Check your connection and try again.",
    "auth/too-many-requests": "Too many attempts were made. Wait a while before requesting another link."
  };
  return { message: messages[code] || "The account action could not be completed. Please request a fresh link and try again.", code };
}

const params = new URLSearchParams(window.location.search);
const mode = params.get("mode");
const actionCode = params.get("oobCode");
const linkApiKey = params.get("apiKey");
const language = params.get("lang");
if (language) document.documentElement.lang = language;
if (window.location.search) window.history.replaceState(null, document.title, window.location.pathname);

async function initializeAction() {
  if (!firebaseConfigured || !auth) {
    title.textContent = "Account service unavailable";
    intro.textContent = "GlowMaid account security is not configured. Please try again later.";
    showStatus("Firebase Authentication could not be initialized.", { error: true });
    return;
  }
  if (!actionCode || !mode) {
    title.textContent = "Link incomplete";
    intro.textContent = "This account link is missing required information.";
    showStatus("Request a new link from the GlowMaid sign-in page.", { error: true });
    showAccountLink();
    return;
  }
  if (linkApiKey && linkApiKey !== firebaseConfig.apiKey) {
    title.textContent = "Link not recognized";
    intro.textContent = "This link was created for a different Firebase project.";
    showStatus("Request a new link from the GlowMaid sign-in page.", { error: true });
    showAccountLink();
    return;
  }

  try {
    if (mode === "resetPassword") {
      const email = await verifyPasswordResetCode(auth, actionCode);
      title.textContent = "Choose a new password";
      intro.textContent = "Create a new password for your GlowMaid account.";
      emailNote.textContent = email;
      emailNote.hidden = false;
      resetForm.hidden = false;
      showStatus("Your reset link is valid. Enter and confirm your new password.");
      return;
    }

    if (mode === "verifyEmail") {
      const info = await checkActionCode(auth, actionCode);
      title.textContent = "Verify your email";
      intro.textContent = "Confirm this email address to finish setting up your GlowMaid account.";
      emailNote.textContent = info?.data?.email || "";
      emailNote.hidden = !emailNote.textContent;
      confirmAction.textContent = "Verify email address";
      confirmAction.hidden = false;
      showStatus("Your verification link is valid. Select the button to confirm your email.");
      confirmAction.addEventListener("click", async () => {
        confirmAction.disabled = true;
        try {
          await applyActionCode(auth, actionCode);
          confirmAction.hidden = true;
          showStatus("Your email address has been verified.", { success: true });
          showAccountLink();
        } catch (error) {
          const detail = errorMessage(error);
          showStatus(detail.message + " (" + detail.code + ")", { error: true });
          confirmAction.disabled = false;
        }
      });
      return;
    }

    if (mode === "recoverEmail") {
      const info = await checkActionCode(auth, actionCode);
      title.textContent = "Restore account email";
      intro.textContent = "Review the account email change before restoring the previous address.";
      emailNote.textContent = info?.data?.email || "";
      emailNote.hidden = !emailNote.textContent;
      confirmAction.textContent = "Restore email address";
      confirmAction.hidden = false;
      showStatus("This recovery link is valid. Select the button to continue.");
      confirmAction.addEventListener("click", async () => {
        confirmAction.disabled = true;
        try {
          await applyActionCode(auth, actionCode);
          confirmAction.hidden = true;
          showStatus("The account email change has been reversed.", { success: true });
          showAccountLink();
        } catch (error) {
          const detail = errorMessage(error);
          showStatus(detail.message + " (" + detail.code + ")", { error: true });
          confirmAction.disabled = false;
        }
      });
      return;
    }

    title.textContent = "Unsupported account link";
    intro.textContent = "This link type is not supported by this page.";
    showStatus("Return to GlowMaid and request the correct account email.", { error: true });
    showAccountLink();
  } catch (error) {
    console.error("GlowMaid email action validation failed:", error?.code || "unknown");
    const detail = errorMessage(error);
    title.textContent = "This link cannot be used";
    intro.textContent = "Firebase could not validate this account link.";
    showStatus(detail.message + " (" + detail.code + ")", { error: true });
    showAccountLink();
  }
}

resetForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (newPassword.value !== confirmPassword.value) {
    showStatus("The passwords do not match. Check both fields and try again.", { error: true });
    confirmPassword.focus();
    return;
  }
  submitReset.disabled = true;
  showStatus("Updating your password securely…");
  try {
    await confirmPasswordReset(auth, actionCode, newPassword.value);
    resetForm.hidden = true;
    emailNote.hidden = true;
    title.textContent = "Password updated";
    intro.textContent = "Your GlowMaid password has been changed successfully.";
    showStatus("You can now return to GlowMaid and sign in with your new password.", { success: true });
    showAccountLink();
  } catch (error) {
    console.error("GlowMaid password reset confirmation failed:", error?.code || "unknown");
    const detail = errorMessage(error);
    showStatus(detail.message + " (" + detail.code + ")", { error: true });
    submitReset.disabled = false;
  }
});

initializeAction();
