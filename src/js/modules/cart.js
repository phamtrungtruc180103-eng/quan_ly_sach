import { STORAGE_KEYS, readJSON, writeJSON } from "../storage.js";

export function getCart() {
  return readJSON(STORAGE_KEYS.CART, []);
}

export function setCart(cart) {
  writeJSON(STORAGE_KEYS.CART, cart);
}

export function addToCart(bookId, qty = 1) {
  const id = String(bookId);
  const cart = getCart();
  const q = Math.max(1, Number(qty) || 1);
  const idx = cart.findIndex((it) => String(it.bookId) === id);
  if (idx >= 0) {
    cart[idx].qty += q;
  } else {
    cart.push({ bookId: id, qty: q });
  }
  setCart(cart);
  return cart;
}

export function updateQty(bookId, qty) {
  const id = String(bookId);
  const cart = getCart();
  const q = Math.max(0, Number(qty) || 0);
  const idx = cart.findIndex((it) => String(it.bookId) === id);
  if (idx < 0) return cart;
  if (q === 0) {
    cart.splice(idx, 1);
  } else {
    cart[idx].qty = q;
  }
  setCart(cart);
  return cart;
}

export function removeFromCart(bookId) {
  return updateQty(bookId, 0);
}

export function clearCart() {
  setCart([]);
}

export function getCartDetailed(books) {
  const cart = getCart();
  const items = cart
    .map((it) => {
      const book = books.find((b) => String(b.id) === String(it.bookId));
      if (!book) return null;
      return {
        book,
        qty: it.qty,
        lineTotal: book.price * it.qty
      };
    })
    .filter(Boolean);

  const subtotal = items.reduce((sum, it) => sum + it.lineTotal, 0);
  return { items, subtotal };
}

