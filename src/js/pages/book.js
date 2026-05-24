import { initStorageDefaults } from "../storage.js";
import { Toast } from "../ui/toast.js";
import { initHeader, getCurrentUser } from "../ui/header.js";
import { seedBooksIfNeeded } from "../data/seedBooks.js";
import { getBooks, getBookById, getRelatedBooks } from "../modules/books.js";
import { addToCart } from "../modules/cart.js";
import { formatVND, getQueryParam, coverFallbackDataUri, escapeHTML } from "../utils.js";

function starsHtml(rating) {
  const r = Math.max(0, Math.min(5, Number(rating) || 0));
  const filled = Math.round(r);
  const fullStar = "★";
  const emptyStar = "☆";
  let s = "";
  for (let i = 0; i < 5; i++) s += i < filled ? fullStar : emptyStar;
  return s;
}

function redirectToLogin() {
  Toast.error("Vui lòng đăng nhập để thêm sách vào giỏ hàng.");
  window.location.href = "login.html";
}

function renderSpecs(specs = {}) {
  const specsList = document.getElementById("specsList");
  if (!specsList) return;
  const rows = [
    ["Nhà xuất bản", specs.publisher],
    ["Số trang", specs.pages],
    ["Loại bìa", specs.coverType]
  ];

  specsList.innerHTML = rows
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "")
    .map(([label, value]) => {
      return `
        <div style="display:flex; justify-content:space-between; gap:12px; align-items:center;">
          <div class="label" style="margin:0;">${label}</div>
          <div class="pill" style="padding:6px 10px;">${value}</div>
        </div>
      `;
    })
    .join("");
}

function renderRelated(relatedBooks) {
  const relatedEl = document.getElementById("relatedBooks");
  if (!relatedEl) return;

  if (!relatedBooks.length) {
    relatedEl.innerHTML = `<div class="subtext" style="margin:0;">Không có sách liên quan.</div>`;
    return;
  }

  relatedEl.innerHTML = relatedBooks
    .slice(0, 6)
    .map((b) => {
      return `
        <div class="book-card" data-book-id="${b.id}" style="cursor:pointer;">
          <a href="book.html?id=${encodeURIComponent(b.id)}">
            <div class="cover-wrap">
              <img
                src="${b.cover}"
                alt="Bìa ${escapeHTML(b.title)}"
                data-fallback-title="${escapeHTML(b.title)}"
                data-fallback-author="${escapeHTML(b.author)}"
              />
            </div>
          </a>
          <div class="card-body">
            <div class="book-title">${escapeHTML(b.title)}</div>
            <div class="book-meta">Tác giả: ${escapeHTML(b.author)}</div>
            <div class="rating" title="Đánh giá">
              <span class="stars" aria-hidden="true">${starsHtml(b.rating)}</span>
              <span class="pill" style="padding:6px 10px;">${Number(b.rating ?? 0).toFixed(1)}</span>
            </div>
            <div class="book-meta" style="display:flex; justify-content:space-between; gap:10px; align-items:center;">
              <span>Giá</span>
              <b style="color: rgba(255,255,255,0.92);">${formatVND(b.price)}</b>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderBook(book) {
  const header = document.getElementById("bookDetailHeader");
  if (!header) return;

  header.innerHTML = `
    <div class="panel" style="background: rgba(255,255,255,0.04); box-shadow:none;">
      <div class="panel-inner">
        <div class="cover-wrap" style="border-radius: 16px;">
          <img
            src="${book.cover}"
            alt="Bìa ${escapeHTML(book.title)}"
            data-fallback-title="${escapeHTML(book.title)}"
            data-fallback-author="${escapeHTML(book.author)}"
          />
        </div>
      </div>
    </div>
    <div>
      <div style="display:flex; flex-direction:column; gap: 10px;">
        <div>
          <h1 class="page-title" style="margin-bottom:6px;">${escapeHTML(book.title)}</h1>
          <div class="subtext" style="margin-top:0; font-weight:900;">Tác giả: ${escapeHTML(book.author)}</div>
          <div class="rating" style="margin-top:10px;">
            <span class="stars" aria-hidden="true">${starsHtml(book.rating)}</span>
            <span class="pill" style="padding:6px 10px;">${Number(book.rating ?? 0).toFixed(1)}</span>
          </div>
        </div>

        <div class="pill" style="display:inline-flex; align-items:center; gap:8px;">
          <span>Thể loại: <b style="color: rgba(255,255,255,0.92);">${escapeHTML(book.category)}</b></span>
        </div>

        <div class="panel" style="background: rgba(255,255,255,0.04); box-shadow:none;">
          <div class="panel-inner" style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
            <div>
              <div class="label" style="margin:0;">Giá</div>
              <div style="font-size:20px; font-weight:1000; margin-top:6px;">${formatVND(book.price)}</div>
            </div>
            <button id="addToCartBtn" class="btn btn-primary" type="button">Thêm vào giỏ</button>
          </div>
        </div>

        <div class="subtext" style="margin:0; font-weight:800;">
          Mẹo: bạn có thể áp mã giảm giá ở bước thanh toán.
        </div>
      </div>
    </div>
  `;

  const addBtn = document.getElementById("addToCartBtn");
  addBtn?.addEventListener("click", () => {
    const session = getCurrentUser();
    if (!session?.email) {
      redirectToLogin();
      return;
    }
    addToCart(book.id, 1);
    Toast.success("Đã thêm vào giỏ hàng!");
  });
}

function wire() {
  initStorageDefaults();
  seedBooksIfNeeded();
  initHeader();

  const id = getQueryParam("id");
  const book = id ? getBookById(id) : null;
  if (!book) {
    Toast.error("Không tìm thấy sách.");
    window.location.href = "index.html";
    return;
  }

  renderBook(book);
  document.getElementById("descriptionText").textContent = book.description;
  renderSpecs(book.specs);

  const related = getRelatedBooks(book);
  const books = getBooks(); // ensure data loaded
  renderRelated(related);

  // Cover image fallback (handles when data-uri fails to load).
  const imgs = document.querySelectorAll("img[data-fallback-title][data-fallback-author]");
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

wire();

