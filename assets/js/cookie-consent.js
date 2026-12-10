const STORAGE_KEY = "glowmaid-cookie-consent";
const banner = document.getElementById("cookieBanner");
const customizePanel = document.getElementById("cookieCustomize");
const analyticsToggle = document.getElementById("cookieAnalytics");

function readConsent() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

function saveConsent(analytics) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    necessary: true,
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString()
  }));
  if (banner) banner.hidden = true;
}

if (banner && !readConsent()) banner.hidden = false;

document.getElementById("acceptCookies")?.addEventListener("click", () => saveConsent(true));
document.getElementById("rejectCookies")?.addEventListener("click", () => saveConsent(false));
document.getElementById("customizeCookies")?.addEventListener("click", () => {
  customizePanel.hidden = !customizePanel.hidden;
  document.getElementById("customizeCookies").setAttribute("aria-expanded", String(!customizePanel.hidden));
});
document.getElementById("saveCustomCookies")?.addEventListener("click", () => {
  saveConsent(Boolean(analyticsToggle?.checked));
});

document.querySelectorAll("[data-open-cookie-settings]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    if (banner) banner.hidden = false;
    if (customizePanel) customizePanel.hidden = false;
    analyticsToggle.checked = Boolean(readConsent()?.analytics);
    banner?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
});
