import { STORAGE_KEYS, readJSON, writeJSON } from "../storage.js";
import { normalizeEmail } from "../utils.js";

function getSession() {
  return readJSON(STORAGE_KEYS.SESSION, null);
}

export function getCurrentUser() {
  const session = getSession();
  if (!session?.email) return null;
  return session;
}

export function logout() {
  writeJSON(STORAGE_KEYS.SESSION, null);
  try {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  } catch {
    // ignore
  }
}

export function initHeader() {
  const session = getSession();
  const authLinks = document.getElementById("authLinks");
  const userArea = document.getElementById("userArea");
  const usernameEl = document.getElementById("username");
  const logoutBtn = document.getElementById("logoutBtn");

  if (!authLinks || !userArea || !usernameEl) {
    // Not a page with header.
    return;
  }

  if (!session?.email) {
    authLinks.classList.remove("hidden");
    userArea.classList.add("hidden");
    return;
  }

  // Show user area
  authLinks.classList.add("hidden");
  userArea.classList.remove("hidden");

  const name = session.fullName || session.email;
  usernameEl.textContent = name;

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      logout();
      window.location.href = "login.html";
    });
  }
}

