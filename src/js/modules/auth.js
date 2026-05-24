import { STORAGE_KEYS, readJSON, writeJSON } from "../storage.js";
import { normalizeEmail } from "../utils.js";

function validateEmail(email) {
  // Simple, pragmatic email check.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function getUsers() {
  return readJSON(STORAGE_KEYS.USERS, []);
}

export function registerUser({ fullName, email, password, confirmPassword }) {
  const users = getUsers();

  const full = String(fullName || "").trim();
  const em = normalizeEmail(email);
  const pass = String(password || "");
  const conf = String(confirmPassword || "");

  if (!full) return { ok: false, message: "Vui lòng nhập họ tên." };
  if (!em) return { ok: false, message: "Vui lòng nhập email." };
  if (!validateEmail(em)) return { ok: false, message: "Email không hợp lệ." };
  if (pass.length < 6) return { ok: false, message: "Mật khẩu phải từ 6 ký tự trở lên." };
  if (pass !== conf) return { ok: false, message: "Mật khẩu xác nhận chưa khớp." };

  const exists = users.some((u) => normalizeEmail(u.email) === em);
  if (exists) return { ok: false, message: "Email đã tồn tại. Vui lòng dùng email khác." };

  // Note: For demo/front-end only: store password as-is.
  const user = {
    id: em,
    fullName: full,
    email: em,
    password: pass,
    createdAt: new Date().toISOString()
  };

  users.push(user);
  writeJSON(STORAGE_KEYS.USERS, users);

  const session = {
    email: em,
    fullName: full,
    loginAt: new Date().toISOString()
  };
  writeJSON(STORAGE_KEYS.SESSION, session);

  return { ok: true, user: session };
}

export function loginUser({ email, password }) {
  const users = getUsers();
  const em = normalizeEmail(email);
  const pass = String(password || "");

  if (!em) return { ok: false, message: "Vui lòng nhập email." };
  if (!pass) return { ok: false, message: "Vui lòng nhập mật khẩu." };

  const user = users.find((u) => normalizeEmail(u.email) === em);
  if (!user) return { ok: false, message: "Email không tồn tại." };
  if (user.password !== pass) return { ok: false, message: "Mật khẩu không đúng." };

  const session = {
    email: em,
    fullName: user.fullName || em,
    loginAt: new Date().toISOString()
  };
  writeJSON(STORAGE_KEYS.SESSION, session);
  return { ok: true, user: session };
}

export function clearSession() {
  writeJSON(STORAGE_KEYS.SESSION, null);
  try {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  } catch {
    // ignore
  }
}

