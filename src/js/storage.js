const DEFAULTS = {
  users: [],
  books: [],
  cart: [],
  orders: []
};

export const STORAGE_KEYS = {
  USERS: "bookshop_users",
  SESSION: "bookshop_session",
  BOOKS: "bookshop_books",
  BOOKS_VERSION: "bookshop_books_version",
  CART: "bookshop_cart",
  ORDERS: "bookshop_orders"
};

function safeParseJSON(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function readJSON(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  const parsed = safeParseJSON(raw);
  return parsed ?? fallback;
}

export function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function initStorageDefaults() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    writeJSON(STORAGE_KEYS.USERS, DEFAULTS.users);
  }
  if (!localStorage.getItem(STORAGE_KEYS.BOOKS)) {
    writeJSON(STORAGE_KEYS.BOOKS, DEFAULTS.books);
  }
  if (!localStorage.getItem(STORAGE_KEYS.CART)) {
    writeJSON(STORAGE_KEYS.CART, DEFAULTS.cart);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    writeJSON(STORAGE_KEYS.ORDERS, DEFAULTS.orders);
  }
}

