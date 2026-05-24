import { initStorageDefaults } from "../storage.js";
import { Toast } from "../ui/toast.js";
import { initHeader, getCurrentUser } from "../ui/header.js";
import { seedBooksIfNeeded } from "../data/seedBooks.js";
import { getBooks } from "../modules/books.js";
import { getCart, getCartDetailed, updateQty, removeFromCart } from "../modules/cart.js";
import { formatVND, escapeHTML, coverFallbackDataUri } from "../utils.js";

const SHIPPING_FEE = 30000;

function redirectToLogin() {
  Toast.error("Bạn cần đăng nhập để xem và thanh toán giỏ hàng.");
  window.location.href = "login.html";
}

function requireLogin() {
  const session = getCurrentUser();
  if (!session?.email) {
    redirectToLogin();
    return false;
  }
  return true;
}

function renderCart({ books, cartDetail }) {
  const cartItemsEl = document.getElementById("cartItems");
  const subtotalText = document.getElementById("subtotalText");
  const shippingText = document.getElementById("shippingText");
  const totalText = document.getElementById("totalText");
  const toCheckoutBtn = document.getElementById("toCheckoutBtn");

  if (!cartItemsEl || !subtotalText || !shippingText || !totalText || !toCheckoutBtn) return;

  const { items, subtotal } = cartDetail;

  subtotalText.textContent = formatVND(subtotal);
  shippingText.textContent = formatVND(SHIPPING_FEE);
  totalText.textContent = formatVND(subtotal + SHIPPING_FEE);

  if (items.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="subtext" style="margin:0;">
        Giỏ hàng hiện đang trống. Hãy quay lại cửa hàng để chọn sách.
      </div>
      <a class="btn btn-secondary" href="index.html" style="margin-top:10px; width:100%; text-align:center;">Tới cửa hàng</a>
    `;
    toCheckoutBtn.disabled = true;
    toCheckoutBtn.style.opacity = "0.6";
    return;
  }

  toCheckoutBtn.disabled = false;
  toCheckoutBtn.style.opacity = "1";

  cartItemsEl.innerHTML = items
    .map((it) => {
      const book = it.book;
      return `
        <div class="panel" style="background: rgba(255,255,255,0.04); box-shadow:none;">
          <div class="panel-inner" style="display:flex; gap:12px; align-items:flex-start;">
            <div style="width:72px; flex:0 0 72px; border-radius:14px; overflow:hidden; border:1px solid rgba(255,255,255,0.1);">
              <a href="book.html?id=${encodeURIComponent(book.id)}" aria-label="Xem chi tiết ${book.title}">
                <img
                  src="${book.cover}"
                  alt="Bìa ${escapeHTML(book.title)}"
                  data-fallback-title="${escapeHTML(book.title)}"
                  data-fallback-author="${escapeHTML(book.author)}"
                />
              </a>
            </div>
            <div style="flex:1; min-width:0;">
              <div style="font-weight:900; line-height:1.25; margin-bottom:4px;">${book.title}</div>
              <div class="subtext" style="margin:0; font-weight:800;">Tác giả: ${book.author}</div>
              <div class="subtext" style="margin:8px 0 0; font-weight:800;">Đơn giá: ${formatVND(book.price)}</div>
              <div style="display:flex; align-items:center; gap:10px; margin-top:10px;">
                <button class="btn btn-secondary btn-sm qtyMinusBtn" type="button" data-book-id="${book.id}">-</button>
                <div class="pill" style="padding:8px 14px; font-weight:900;">${it.qty}</div>
                <button class="btn btn-secondary btn-sm qtyPlusBtn" type="button" data-book-id="${book.id}">+</button>
                <button class="btn btn-danger btn-sm removeBtn" type="button" data-book-id="${book.id}" style="margin-left:auto;">Xóa</button>
              </div>
              <div class="subtext" style="margin:8px 0 0; font-weight:900;">
                Thành tiền: ${formatVND(it.lineTotal)}
              </div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function wireCartActions({ books }) {
  const cartItemsEl = document.getElementById("cartItems");
  if (!cartItemsEl) return;

  function wireCoverFallbacks(rootEl) {
    const imgs = rootEl.querySelectorAll("img[data-fallback-title][data-fallback-author]");
    for (const img of imgs) {
      img.addEventListener(
        "error",
        () => {
          const t = img.getAttribute("data-fallback-title") || "";
          const a = img.getAttribute("data-fallback-author") || "";
          img.src = coverFallbackDataUri(t, a);
        },
        { once: true }
      );
    }
  }

  cartItemsEl.addEventListener("click", (e) => {
    const btn = e.target?.closest?.("button");
    if (!btn) return;
    const bookId = btn.getAttribute("data-book-id");
    if (!bookId) return;

    const cart = getCart();
    const item = cart.find((it) => String(it.bookId) === String(bookId));
    const currentQty = item?.qty ?? 0;

    if (btn.classList.contains("qtyMinusBtn")) {
      updateQty(bookId, currentQty - 1);
      Toast.success("Đã cập nhật số lượng.");
    }
    if (btn.classList.contains("qtyPlusBtn")) {
      updateQty(bookId, currentQty + 1);
      Toast.success("Đã cập nhật số lượng.");
    }
    if (btn.classList.contains("removeBtn")) {
      removeFromCart(bookId);
      Toast.success("Đã xóa khỏi giỏ.");
    }

    // Re-render from storage.
    const cartDetail = getCartDetailed(books);
    renderCart({ books, cartDetail });
    wireCoverFallbacks(cartItemsEl);
  });

  wireCoverFallbacks(cartItemsEl);
}

function wire() {
  initStorageDefaults();
  seedBooksIfNeeded();
  initHeader();

  if (!requireLogin()) return;

  const books = getBooks();
  const cartDetail = getCartDetailed(books);
  renderCart({ books, cartDetail });
  wireCartActions({ books });

  const toCheckoutBtn = document.getElementById("toCheckoutBtn");
  toCheckoutBtn?.addEventListener("click", () => {
    if (getCart().length === 0) return;
    window.location.href = "checkout.html";
  });
}

wire();

